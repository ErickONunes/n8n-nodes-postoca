import type { INodeProperties } from 'n8n-workflow';

const show = (resource: string, operation: string[]) => ({
	show: { resource: [resource], operation },
});

const operations = (
	resource: string,
	options: INodeProperties['options'],
	defaultValue: string,
): INodeProperties => ({
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: [resource] } },
	options,
	default: defaultValue,
});

const brand: INodeProperties = {
	displayName: 'Brand',
	name: 'brand',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	description: 'The brand (client) to work with',
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: { searchListMethod: 'searchBrands', searchable: true },
		},
		{
			displayName: 'By Slug or ID',
			name: 'id',
			type: 'string',
			placeholder: 'e.g. my-brand',
		},
	],
};

const brandFor = (resource: string, operation: string[]): INodeProperties => ({
	...brand,
	displayOptions: show(resource, operation),
});

const networkOptions = [
	{ name: 'Bluesky', value: 'bluesky' },
	{ name: 'Facebook', value: 'facebook' },
	{ name: 'Google Business Profile', value: 'google_business' },
	{ name: 'Instagram', value: 'instagram' },
	{ name: 'LinkedIn', value: 'linkedin' },
	{ name: 'Pinterest', value: 'pinterest' },
	{ name: 'Threads', value: 'threads' },
	{ name: 'TikTok', value: 'tiktok' },
	{ name: 'X (Twitter)', value: 'x' },
	{ name: 'YouTube', value: 'youtube' },
];

const formatOptions = [
	{ name: 'Carousel', value: 'carousel' },
	{ name: 'Document', value: 'document' },
	{ name: 'Image', value: 'image' },
	{ name: 'Reel', value: 'reel' },
	{ name: 'Short', value: 'short' },
	{ name: 'Story', value: 'story' },
	{ name: 'Text', value: 'text' },
	{ name: 'Video', value: 'video' },
];

const networks: INodeProperties = {
	displayName: 'Networks',
	name: 'networks',
	type: 'fixedCollection',
	typeOptions: { multipleValues: true, multipleValueButtonText: 'Add Network' },
	default: {},
	placeholder: 'Add Network',
	description: 'One entry per social network, each with its own format and text',
	options: [
		{
			displayName: 'Network',
			name: 'network',
			values: [
				{
					displayName: 'Network',
					name: 'network',
					type: 'options',
					options: networkOptions,
					default: 'instagram',
				},
				{
					displayName: 'Format',
					name: 'format',
					type: 'options',
					options: formatOptions,
					default: 'image',
					description:
						'Not every network has every format. See <a href="https://postoca.com.br/docs/redes-e-formatos">the table</a>.',
				},
				{
					displayName: 'Text',
					name: 'text',
					type: 'string',
					typeOptions: { rows: 4 },
					default: '',
				},
				{
					displayName: 'Options',
					name: 'options',
					type: 'collection',
					placeholder: 'Add Option',
					default: {},
					options: [
						{
							displayName: 'Extra Options',
							name: 'extra',
							type: 'fixedCollection',
							typeOptions: { multipleValues: true },
							default: {},
							placeholder: 'Add Option',
							description:
								'Other options of the network. See <a href="https://postoca.com.br/docs/redes-e-formatos">the list</a>.',
							options: [
								{
									displayName: 'Option',
									name: 'option',
									values: [
										{
											displayName: 'Name',
											name: 'name',
											type: 'string',
											default: '',
											placeholder: 'e.g. collaborators',
										},
										{ displayName: 'Value', name: 'value', type: 'string', default: '' },
									],
								},
							],
						},
						{
							displayName: 'First Comment',
							name: 'firstComment',
							type: 'string',
							default: '',
							description: 'Comment published right after the post',
						},
						{
							displayName: 'Pinterest Board ID',
							name: 'pinterestBoardId',
							type: 'string',
							default: '',
							description: 'Required on Pinterest',
						},
						{
							displayName: 'TikTok Privacy',
							name: 'tiktokPrivacy',
							type: 'options',
							options: [
								{ name: 'Everyone', value: 'PUBLIC_TO_EVERYONE' },
								{ name: 'Followers', value: 'FOLLOWER_OF_CREATOR' },
								{ name: 'Friends', value: 'MUTUAL_FOLLOW_FRIENDS' },
								{ name: 'Only Me', value: 'SELF_ONLY' },
							],
							default: 'SELF_ONLY',
							description: 'Who can see the post. Without this option it is published as private.',
						},
						{
							displayName: 'Title',
							name: 'title',
							type: 'string',
							default: '',
							description: 'Required on YouTube, optional on Pinterest',
						},
						{
							displayName: 'YouTube Privacy',
							name: 'youtubePrivacy',
							type: 'options',
							options: [
								{ name: 'Private', value: 'private' },
								{ name: 'Public', value: 'public' },
								{ name: 'Unlisted', value: 'unlisted' },
							],
							default: 'private',
							description: 'Who can see the post. Without this option it is published as private.',
						},
					],
				},
			],
		},
	],
};

const mediaIds: INodeProperties = {
	displayName: 'Media IDs',
	name: 'mediaIds',
	type: 'string',
	default: '',
	description: 'IDs from the brand library, in order. Separate them with commas or pass an array.',
};
const scheduledAt: INodeProperties = {
	displayName: 'Schedule For',
	name: 'scheduledAt',
	type: 'dateTime',
	default: '',
	description: "When to publish. A time without an offset is read in the brand's time zone.",
};
const tags: INodeProperties = {
	displayName: 'Tags',
	name: 'tags',
	type: 'string',
	default: '',
	description: 'Internal labels, separated by commas',
};
const title: INodeProperties = {
	displayName: 'Internal Title',
	name: 'title',
	type: 'string',
	default: '',
	description: 'Only your team sees it',
};

const listControls = (resource: string): INodeProperties[] => [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: show(resource, ['getAll']),
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		displayOptions: { show: { resource: [resource], operation: ['getAll'], returnAll: [false] } },
		description: 'Max number of results to return',
	},
];

export const properties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Account', value: 'account' },
			{ name: 'Brand', value: 'brand' },
			{ name: 'Media', value: 'media' },
			{ name: 'Metric', value: 'metric' },
			{ name: 'Post', value: 'post' },
			{ name: 'Usage', value: 'usage' },
		],
		default: 'post',
	},
	operations(
		'account',
		[
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many accounts',
				description: 'List the social accounts connected to a brand',
			},
		],
		'getAll',
	),
	operations(
		'brand',
		[
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many brands',
				description: 'List the brands of the agency',
			},
		],
		'getAll',
	),
	operations(
		'media',
		[
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many media files',
				description: 'List the 100 most recent files of a brand',
			},
			{
				name: 'Import From URL',
				value: 'import',
				action: 'Import media from a URL',
				description: 'Download a file from a public link, including Google Drive and Dropbox',
			},
			{
				name: 'Upload',
				value: 'upload',
				action: 'Upload media',
				description: 'Send a file from a previous node',
			},
		],
		'upload',
	),
	operations(
		'metric',
		[
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many metrics',
				description: 'Get daily numbers for each account of a brand',
			},
		],
		'getAll',
	),
	operations(
		'post',
		[
			{
				name: 'Approve',
				value: 'approve',
				action: 'Approve a post',
				description: 'Approve a post that is in review, without asking the client',
			},
			{
				name: 'Create',
				value: 'create',
				action: 'Create a post',
				description: 'Create a post for one or more networks',
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete a post',
				description: 'Permanently delete a post that has not been sent to any network',
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a post',
				description: 'Get a post with its results and validation issues',
			},
			{ name: 'Get Many', value: 'getAll', action: 'Get many posts', description: 'List posts' },
			{
				name: 'Publish Now',
				value: 'publish',
				action: 'Publish a post now',
				description: 'Publish an approved post without waiting for its scheduled time',
			},
			{
				name: 'Send for Approval',
				value: 'submit',
				action: 'Send a post for approval',
				description: 'Send a draft to the client approval link',
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update a post',
				description: 'Edit a draft or a post with requested changes',
			},
		],
		'create',
	),
	operations(
		'usage',
		[
			{
				name: 'Get',
				value: 'get',
				action: 'Get usage',
				description: 'Get the plan and the usage of the month',
			},
		],
		'get',
	),

	brandFor('account', ['getAll']),
	brandFor('media', ['getAll', 'import', 'upload']),
	brandFor('metric', ['getAll']),
	brandFor('post', ['create']),

	// Media
	{
		displayName: 'Input Binary Field',
		name: 'binaryPropertyName',
		type: 'string',
		default: 'data',
		required: true,
		displayOptions: show('media', ['upload']),
		hint: 'The name of the input field containing the file to upload',
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. https://example.com/photo.jpg',
		displayOptions: show('media', ['import']),
		description: 'Public link of the file',
	},
	{
		displayName: 'Alt Text',
		name: 'altText',
		type: 'string',
		default: '',
		displayOptions: show('media', ['upload', 'import']),
		description: 'Description of the file for people who use screen readers',
	},

	// Metrics
	{
		displayName: 'From',
		name: 'from',
		type: 'dateTime',
		default: '',
		required: true,
		displayOptions: show('metric', ['getAll']),
		description: 'First day, included. The time is ignored.',
	},
	{
		displayName: 'To',
		name: 'to',
		type: 'dateTime',
		default: '',
		required: true,
		displayOptions: show('metric', ['getAll']),
		description: 'Last day, included. The time is ignored.',
	},

	// Posts
	{
		displayName: 'Post ID',
		name: 'postId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show('post', ['approve', 'delete', 'get', 'publish', 'submit', 'update']),
	},
	{ ...networks, required: true, displayOptions: show('post', ['create']) },
	{
		displayName: 'After Creating',
		name: 'afterCreating',
		type: 'options',
		options: [
			{ name: 'Keep as Draft', value: 'draft' },
			{
				name: 'Publish',
				value: 'publish',
				description:
					'Skip client approval. Goes out at the scheduled time, or now if there is none.',
			},
			{
				name: 'Send for Approval',
				value: 'submit',
				description: 'Only works when the post has no validation issues',
			},
		],
		default: 'draft',
		displayOptions: show('post', ['create']),
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('post', ['create']),
		options: [title, mediaIds, scheduledAt, tags],
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('post', ['update']),
		options: [
			title,
			{ ...mediaIds, description: 'Replaces the media of the post. ' + mediaIds.description },
			{
				...networks,
				description: 'Replaces every network of the post. Include the ones that do not change.',
			},
			{
				displayName: 'Remove Schedule',
				name: 'removeSchedule',
				type: 'boolean',
				default: false,
				description: 'Whether to remove the scheduled date',
			},
			scheduledAt,
			{ ...tags, description: 'Replaces all internal labels. Separate them with commas.' },
		],
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 100 },
		default: 50,
		displayOptions: show('post', ['getAll']),
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show('post', ['getAll']),
		options: [
			{
				displayName: 'Brand Name or ID',
				name: 'brand',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getBrands' },
				default: '',
				description:
					'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
			},
			{
				displayName: 'Scheduled After',
				name: 'from',
				type: 'dateTime',
				default: '',
				description: 'Posts without a date are left out',
			},
			{
				displayName: 'Scheduled Before',
				name: 'to',
				type: 'dateTime',
				default: '',
				description: 'Posts without a date are left out',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Approved', value: 'approved' },
					{ name: 'Archived', value: 'archived' },
					{ name: 'Changes Requested', value: 'changes_requested' },
					{ name: 'Draft', value: 'draft' },
					{ name: 'In Review', value: 'in_review' },
				],
				default: 'draft',
			},
		],
	},

	...listControls('account'),
	...listControls('brand'),
	...listControls('media'),
	...listControls('metric'),
];
