import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

type Context = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;

export interface ApiRequest {
	qs?: IDataObject;
	body?: IHttpRequestOptions['body'];
	headers?: IDataObject;
	itemIndex?: number;
}

const HINTS: Record<string, string> = {
	has_issues:
		'The post is saved as a draft. Fix what is missing with "Update a post" instead of creating it again, so you do not end up with duplicates.',
	plan_inactive: 'The Postoca subscription is not active. Read operations keep working.',
	forbidden: 'Use a write key created by an owner or admin of the agency.',
	rate_limited: 'Wait a minute, or turn on "Retry On Fail" in the node settings.',
};

/** Error returned by the API: { error: { code, message } }. */
export function readApiError(error: unknown): { status?: string; code?: string; message?: string } {
	const source = (error ?? {}) as IDataObject;
	const response = source.response as IDataObject | undefined;
	const context = source.context as IDataObject | undefined;
	const cause = source.cause as IDataObject | undefined;
	const bodies = [
		response?.data,
		response?.body,
		context?.data,
		(cause?.response as IDataObject | undefined)?.data,
	];
	const status = source.httpCode ?? source.status ?? response?.status ?? response?.statusCode;
	for (const body of bodies) {
		const detail = (body as IDataObject | undefined)?.error as IDataObject | undefined;
		if (detail?.code) {
			return {
				status: status === undefined || status === null ? undefined : String(status),
				code: String(detail.code),
				message: String(detail.message ?? ''),
			};
		}
	}
	return { status: status === undefined || status === null ? undefined : String(status) };
}

/** Calls the API and returns what is inside `data`. */
export async function postocaRequest<T = IDataObject>(
	context: Context,
	method: IHttpRequestMethods,
	path: string,
	{ qs, body, headers, itemIndex }: ApiRequest = {},
): Promise<T> {
	const credentials = await context.getCredentials('postocaApi');
	const baseUrl = String(credentials.baseUrl).trim().replace(/\/+$/, '');
	try {
		const response = await context.helpers.httpRequestWithAuthentication.call(
			context,
			'postocaApi',
			{
				method,
				url: `${baseUrl}/api/v1${path}`,
				json: true,
				...(qs ? { qs } : {}),
				...(body === undefined ? {} : { body }),
				...(headers ? { headers } : {}),
			},
		);
		return (response as { data: T }).data;
	} catch (error) {
		const { status, code, message } = readApiError(error);
		const apiError = new NodeApiError(context.getNode(), error as JsonObject, {
			...(status ? { httpCode: status } : {}),
			...(itemIndex === undefined ? {} : { itemIndex }),
		});
		// n8n may hand over an error that is already wrapped, and then it ignores the options above.
		if (message) apiError.message = message;
		if (code) apiError.description = HINTS[code] ?? `Postoca error code: ${code}`;
		throw apiError;
	}
}

export const segment = (value: string) => encodeURIComponent(value.trim());
