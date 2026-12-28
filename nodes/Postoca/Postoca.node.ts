import type {
	IDataObject,
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodeListSearchResult,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { properties } from './shared/descriptions';
import { postocaRequest, segment } from './shared/transport';
import { toDay, toInstant, toList, toSchedule, toVariants } from './shared/values';

type Brand = { id: string; slug: string; name: string };

async function runPost(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	if (operation === 'create') {
		const fields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
		const after = this.getNodeParameter('afterCreating', i) as string;
		const variants = toVariants(this.getNodeParameter('networks', i, {}) as IDataObject);
		if (!variants.length) {
			throw new NodeOperationError(this.getNode(), 'Add at least one network', { itemIndex: i });
		}
		const scheduledAt = toSchedule(fields.scheduledAt);
		return await postocaRequest(this, 'POST', '/posts', {
			itemIndex: i,
			body: {
				brand: this.getNodeParameter('brand', i, '', { extractValue: true }) as string,
				variants,
				mediaIds: toList(fields.mediaIds),
				tags: toList(fields.tags),
				...(fields.title ? { title: String(fields.title) } : {}),
				...(scheduledAt ? { scheduledAt } : {}),
				submitForApproval: after === 'submit',
				autoPublish: after === 'publish',
			},
		});
	}

	if (operation === 'getAll') {
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
		const timeZone = this.getTimezone();
		const from = toInstant(filters.from, timeZone);
		const to = toInstant(filters.to, timeZone);
		return await postocaRequest<IDataObject[]>(this, 'GET', '/posts', {
			itemIndex: i,
			qs: {
				limit: this.getNodeParameter('limit', i) as number,
				...(filters.brand ? { brand: filters.brand } : {}),
				...(filters.status ? { status: filters.status } : {}),
				...(from ? { from } : {}),
				...(to ? { to } : {}),
			},
		});
	}

	const postId = (this.getNodeParameter('postId', i) as string).trim();
	if (!postId) {
		throw new NodeOperationError(this.getNode(), 'Post ID is empty', { itemIndex: i });
	}
	const path = `/posts/${segment(postId)}`;

	if (operation === 'get') return await postocaRequest(this, 'GET', path, { itemIndex: i });
	if (operation === 'delete') {
		return await postocaRequest(this, 'DELETE', path, { itemIndex: i });
	}
	if (operation === 'update') {
		const fields = this.getNodeParameter('updateFields', i, {}) as IDataObject;
		const body: IDataObject = {};
		if (fields.title !== undefined) body.title = String(fields.title);
		if (fields.mediaIds !== undefined) body.mediaIds = toList(fields.mediaIds);
		if (fields.tags !== undefined) body.tags = toList(fields.tags);
		if (fields.removeSchedule) body.scheduledAt = '';
		else if (toSchedule(fields.scheduledAt)) body.scheduledAt = toSchedule(fields.scheduledAt);
		const variants = toVariants((fields.networks as IDataObject | undefined) ?? {});
		if (variants.length) body.variants = variants;
		if (!Object.keys(body).length) {
			throw new NodeOperationError(this.getNode(), 'Add at least one field to update', {
				itemIndex: i,
			});
		}
		return await postocaRequest(this, 'PATCH', path, { itemIndex: i, body });
	}
	if (operation === 'approve' || operation === 'publish' || operation === 'submit') {
		return await postocaRequest(this, 'POST', `${path}/${operation}`, { itemIndex: i });
	}
	throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`, { itemIndex: i });
}

async function runMedia(
	this: IExecuteFunctions,
	operation: string,
	brand: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const path = `/brands/${segment(brand)}/media`;
	if (operation === 'getAll')
		return await postocaRequest<IDataObject[]>(this, 'GET', path, { itemIndex: i });

	const altText = this.getNodeParameter('altText', i, '') as string;
	if (operation === 'import') {
		const url = this.getNodeParameter('url', i) as string;
		return await postocaRequest(this, 'POST', `${path}/import`, {
			itemIndex: i,
			body: { url, ...(altText ? { altText } : {}) },
		});
	}

	const property = this.getNodeParameter('binaryPropertyName', i) as string;
	const binary = this.helpers.assertBinaryData(i, property);
	// Files kept outside memory are streamed, so large videos do not fill it.
	const stored = binary.id
		? {
				body: await this.helpers.getBinaryStream(binary.id),
				size: (await this.helpers.getBinaryMetadata(binary.id)).fileSize,
			}
		: undefined;
	const body = stored?.body ?? (await this.helpers.getBinaryDataBuffer(i, property));
	const size = stored ? stored.size : (body as Buffer).length;
	return await postocaRequest(this, 'POST', path, {
		itemIndex: i,
		body,
		headers: { 'Content-Type': binary.mimeType, ...(size ? { 'Content-Length': size } : {}) },
		...(altText ? { qs: { altText } } : {}),
	});
}

export class Postoca implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Postoca',
		name: 'postoca',
		icon: { light: 'file:../../icons/postoca.svg', dark: 'file:../../icons/postoca.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Create, approve, schedule and publish social media posts with Postoca',
		defaults: { name: 'Postoca' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'postocaApi', required: true }],
		properties,
	};

	methods = {
		listSearch: {
			async searchBrands(
				this: ILoadOptionsFunctions,
				filter?: string,
			): Promise<INodeListSearchResult> {
				const brands = await postocaRequest<Brand[]>(this, 'GET', '/brands');
				const term = filter?.toLowerCase() ?? '';
				return {
					results: brands
						.filter((b) => `${b.name} ${b.slug}`.toLowerCase().includes(term))
						.map((b) => ({ name: b.name, value: b.id })),
				};
			},
		},
		loadOptions: {
			async getBrands(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const brands = await postocaRequest<Brand[]>(this, 'GET', '/brands');
				return brands.map((b) => ({ name: b.name, value: b.id }));
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				let result: IDataObject | IDataObject[];

				if (resource === 'post') {
					result = await runPost.call(this, operation, i);
				} else if (resource === 'usage') {
					result = await postocaRequest(this, 'GET', '/usage', { itemIndex: i });
				} else if (resource === 'brand') {
					result = await postocaRequest<IDataObject[]>(this, 'GET', '/brands', { itemIndex: i });
				} else {
					const brand = this.getNodeParameter('brand', i, '', { extractValue: true }) as string;
					if (!brand) {
						throw new NodeOperationError(this.getNode(), 'Choose a brand', { itemIndex: i });
					}
					if (resource === 'media') {
						result = await runMedia.call(this, operation, brand, i);
					} else if (resource === 'metric') {
						const metrics = await postocaRequest(this, 'GET', `/brands/${segment(brand)}/metrics`, {
							itemIndex: i,
							qs: {
								from: toDay(this.getNodeParameter('from', i)),
								to: toDay(this.getNodeParameter('to', i)),
							},
						});
						result = metrics.days as IDataObject[];
					} else {
						result = await postocaRequest<IDataObject[]>(
							this,
							'GET',
							`/brands/${segment(brand)}/accounts`,
							{
								itemIndex: i,
							},
						);
					}
				}

				if (Array.isArray(result) && resource !== 'post') {
					const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
					if (!returnAll) result = result.slice(0, this.getNodeParameter('limit', i, 50) as number);
				}
				for (const json of Array.isArray(result) ? result : [result]) {
					returnData.push({ json, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeApiError) {
					throw new NodeApiError(this.getNode(), error as unknown as JsonObject, { itemIndex: i });
				}
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
