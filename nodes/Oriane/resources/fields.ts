import type { IDisplayOptions, INodeProperties, INodePropertyOptions } from 'n8n-workflow';

export const platformOptions = [
	{ name: 'Instagram', value: 'instagram' },
	{ name: 'TikTok', value: 'tiktok' },
	{ name: 'YouTube', value: 'youtube' },
];

export const commaSeparated = (normalize = '') =>
	`={{ $value.split(",").map((item) => item.trim()${normalize}).filter((item) => item) }}`;

export const withoutPrefix = '.replace(/^[#@]/, "")';

export const textFilter = (
	displayName: string,
	name: string,
	field: string,
	placeholder: string,
	description: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: {
		send: {
			type: 'body',
			property: `filters.${field}.includesFuzzy.values`,
			value: '={{ [$value] }}',
		},
	},
});

export const listFilter = (
	displayName: string,
	name: string,
	property: string,
	placeholder: string,
	description: string,
	normalize = '',
): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: {
		send: { type: 'body', property: `filters.${property}`, value: commaSeparated(normalize) },
	},
});

export const boundFilter = (
	displayName: string,
	name: string,
	property: string,
	description: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'number',
	typeOptions: { minValue: 0 },
	default: 0,
	description,
	routing: { send: { type: 'body', property: `filters.${property}` } },
});

export const dateFilter = (
	displayName: string,
	name: string,
	property: string,
	description: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'dateTime',
	default: '',
	description,
	routing: { send: { type: 'body', property: `filters.${property}` } },
});

export const platformsFilter = (description: string): INodeProperties => ({
	displayName: 'Platforms',
	name: 'platforms',
	type: 'multiOptions',
	options: platformOptions,
	default: [],
	description,
	routing: { send: { type: 'body', property: 'filters.platform.includes' } },
});

export const projectionField = (
	displayOptions: IDisplayOptions,
	description: string,
): INodeProperties => ({
	displayName: 'Projection',
	name: 'projection',
	type: 'options',
	options: [
		{ name: 'Basic', value: 'basic' },
		{ name: 'Default', value: 'default' },
		{ name: 'Full', value: 'full' },
	],
	default: 'basic',
	description,
	displayOptions,
	routing: { send: { type: 'query', property: 'projection' } },
});

export const maxResultsField = (
	displayOptions: IDisplayOptions,
	maxValue: number,
	defaultValue: number,
	description: string,
): INodeProperties => ({
	displayName: 'Max Results',
	name: 'maxResults',
	type: 'number',
	typeOptions: { minValue: 1, maxValue },
	default: defaultValue,
	description,
	displayOptions,
	routing: { send: { type: 'query', property: 'limit' } },
});

export const simplifyField = (displayOptions: IDisplayOptions): INodeProperties => ({
	displayName: 'Simplify',
	name: 'simplify',
	type: 'boolean',
	default: true,
	description:
		'Whether to return one item per result instead of the whole response, which also has the total count, the credits consumed, the aggregations and the targets that could not be fetched',
	displayOptions,
	routing: {
		output: {
			postReceive: [
				{
					type: 'rootProperty',
					enabled: '={{ $value }}',
					properties: { property: 'data.results' },
				},
			],
		},
	},
});

export const offsetOption: INodeProperties = {
	displayName: 'Offset',
	name: 'offset',
	type: 'number',
	typeOptions: { minValue: 0 },
	default: 0,
	description: 'Number of results to skip, to read the next page of the same query',
	routing: { send: { type: 'query', property: 'offset' } },
};

export const returnAllField = (
	displayOptions: IDisplayOptions,
	rootProperty: string,
): INodeProperties => ({
	displayName: 'Return All',
	name: 'returnAll',
	type: 'boolean',
	default: false,
	description: 'Whether to return all results or only up to a given limit',
	displayOptions,
	routing: {
		send: { paginate: '={{ $value }}' },
		operations: {
			pagination: {
				type: 'offset',
				properties: {
					limitParameter: 'limit',
					offsetParameter: 'offset',
					pageSize: 100,
					rootProperty,
					type: 'query',
				},
			},
		},
	},
});

export const limitField = (displayOptions: IDisplayOptions): INodeProperties => ({
	displayName: 'Limit',
	name: 'limit',
	type: 'number',
	typeOptions: { minValue: 1, maxValue: 100 },
	default: 50,
	description: 'Max number of results to return',
	displayOptions: { ...displayOptions, show: { ...displayOptions.show, returnAll: [false] } },
	routing: { send: { type: 'query', property: 'limit' } },
});

export const unwrapPage = (rootProperty: string) => ({
	postReceive: [
		{
			type: 'rootProperty' as const,
			enabled: '={{ !$parameter.returnAll }}',
			properties: { property: rootProperty },
		},
	],
});

export const unwrap = {
	postReceive: [{ type: 'rootProperty' as const, properties: { property: 'data' } }],
};

type Show = { resource: string[]; operation: string[] };

export const queryFields = (show: Show, endpoint: string, example: string): INodeProperties[] => [
	{
		displayName: 'Query',
		name: 'queryMode',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Using Fields Below', value: 'fields' },
			{ name: 'Using JSON', value: 'json' },
		],
		default: 'fields',
		description:
			'Whether to search with the common filters below or with a full query tree in JSON, which can combine any filter in and/or groups',
		displayOptions: { show },
	},
	{
		displayName: 'Query (JSON)',
		name: 'query',
		type: 'json',
		required: true,
		default: example,
		description: `The query tree, as the body of <a href="https://connect.oriane.xyz/rest/docs">POST /rest${endpoint}</a>`,
		displayOptions: { show: { ...show, queryMode: ['json'] } },
		routing: {
			request: { body: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
		},
	},
];

export const searchOptions = (
	show: Show,
	extraOptions: INodeProperties[],
	sorts: INodePropertyOptions[],
	defaultSort: string,
): INodeProperties => ({
	displayName: 'Options',
	name: 'options',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: { show },
	options: [
		...extraOptions,
		offsetOption,
		{
			displayName: 'Sort',
			name: 'sort',
			type: 'options',
			options: sorts,
			default: defaultSort,
			description: 'Order of the results',
			routing: { send: { type: 'query', property: 'sort' } },
		},
	],
});

export const targetFields = (
	show: Show,
	handleTarget: string,
	platformTargets: string[],
	idTargets: string[],
): INodeProperties[] => [
	{
		displayName: 'Handles',
		name: 'handles',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. nike, adidas',
		description: 'Handles of the accounts, separated by commas',
		displayOptions: { show: { ...show, target: [handleTarget] } },
		routing: {
			send: {
				type: 'body',
				property: `filters.${handleTarget}.exactMatch.values`,
				value: commaSeparated(withoutPrefix),
			},
		},
	},
	{
		...platformsFilter('Platforms to look each handle up on'),
		required: true,
		default: ['instagram'],
		displayOptions: { show: { ...show, target: [handleTarget] } },
	},
	{
		displayName: 'Platform',
		name: 'platform',
		type: 'options',
		options: platformOptions,
		default: 'instagram',
		description: 'Platform the IDs belong to',
		displayOptions: { show: { ...show, target: platformTargets } },
	},
	{
		displayName: 'IDs',
		name: 'ids',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 3456789012345678901, 3456789012345678902',
		description: 'IDs separated by commas',
		displayOptions: { show: { ...show, target: [...platformTargets, ...idTargets] } },
		routing: {
			send: {
				type: 'body',
				property: '={{ "filters." + $parameter.target + ".includes" }}',
				value: `={{ $value.split(",").map((item) => item.trim()).filter((item) => item).map((id) => ${JSON.stringify(platformTargets)}.includes($parameter.target) ? { platform: $parameter.platform, platformId: id } : id) }}`,
			},
		},
	},
];
