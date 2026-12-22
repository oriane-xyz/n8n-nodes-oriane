import type { INodeProperties } from 'n8n-workflow';

import {
	boundFilter,
	listFilter,
	maxResultsField,
	platformsFilter,
	projectionField,
	queryFields,
	searchOptions,
	simplifyField,
	targetFields,
	textFilter,
	unwrap,
	withoutPrefix,
} from './fields';

const search = { resource: ['profile'], operation: ['search'] };
const acquire = { resource: ['profile'], operation: ['acquire', 'acquireTask'] };

export const profileOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['profile'] } },
		options: [
			{
				name: 'Acquire',
				value: 'acquire',
				description: 'Fetch accounts live from Instagram, TikTok and YouTube',
				action: 'Acquire profiles live',
				routing: {
					request: { method: 'POST', url: '/profiles/acquire', body: { operator: 'and' } },
				},
			},
			{
				name: 'Acquire in Background',
				value: 'acquireTask',
				description:
					'Start a task that fetches many accounts live, then read them with Task > Get Results',
				action: 'Acquire profiles in background',
				routing: {
					request: { method: 'POST', url: '/profiles/acquire/task', body: { operator: 'and' } },
					output: unwrap,
				},
			},
			{
				name: 'Search',
				value: 'search',
				description:
					'Search indexed creator and brand accounts by bio, name, handle, language and followers',
				action: 'Search profiles',
				routing: {
					request: { method: 'POST', url: '/profiles/search', body: { operator: 'and' } },
				},
			},
		],
		default: 'search',
	},
];

export const profileFields: INodeProperties[] = [
	...queryFields(
		search,
		'/profiles/search',
		'{\n  "operator": "and",\n  "filters": {\n    "bio": { "includesFuzzy": { "values": ["skincare"] } },\n    "followersCount": { "min": 10000 }\n  }\n}',
	),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { ...search, queryMode: ['fields'] } },
		options: [
			textFilter(
				'Bio Contains',
				'bioContains',
				'bio',
				'e.g. skincare creator',
				'Words that must all appear in the bio, in any order',
			),
			textFilter(
				'Display Name Contains',
				'displayNameContains',
				'displayName',
				'e.g. beauty',
				'Words that must all appear in the display name, in any order',
			),
			listFilter(
				'Handles',
				'handles',
				'handle.exactMatch.values',
				'e.g. nike, adidas',
				'Only these accounts, separated by commas',
				withoutPrefix,
			),
			listFilter(
				'Languages',
				'languages',
				'language.includes',
				'e.g. en, fr',
				'Only accounts in one of these ISO 639-1 languages, separated by commas',
			),
			textFilter(
				'Location Contains',
				'locationContains',
				'locationCompleteAddress',
				'e.g. Paris',
				'Words that must all appear in the address of the account, in any order',
			),
			boundFilter(
				'Max Followers',
				'maxFollowers',
				'followersCount.max',
				'Only accounts with at most this many followers',
			),
			boundFilter(
				'Min Followers',
				'minFollowers',
				'followersCount.min',
				'Only accounts with at least this many followers. Oriane indexes accounts with at least 5,000 followers.',
			),
			platformsFilter('Only accounts on these platforms'),
			{
				displayName: 'Verified',
				name: 'verified',
				type: 'boolean',
				default: true,
				description: 'Whether to return only verified accounts, or only unverified ones',
				routing: { send: { type: 'body', property: 'filters.isVerified' } },
			},
		],
	},
	{
		displayName: 'Acquire By',
		name: 'target',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Handles', value: 'handle', description: 'The accounts with these handles' },
			{ name: 'Oriane IDs', value: 'id', description: 'The profiles with these Oriane IDs' },
			{
				name: 'Platform IDs',
				value: 'platformId',
				description: 'The accounts with these IDs on the platform',
			},
		],
		default: 'handle',
		displayOptions: { show: acquire },
	},
	...targetFields(acquire, 'handle', ['platformId'], ['id']),
	projectionField(
		{ show: { resource: ['profile'], operation: ['search', 'acquire', 'acquireTask'] } },
		'How much of each profile to return. Richer projections cost more credits per profile, see Account > Get Pricing. Basic has the handle, display name, followers and profile picture. Default adds the bio, counts, verification and location. Full adds the public emails and the language.',
	),
	maxResultsField(
		{ show: search },
		100,
		10,
		'Maximum number of profiles to return. Each returned profile costs credits.',
	),
	maxResultsField(
		{ show: { resource: ['profile'], operation: ['acquire'] } },
		20,
		20,
		'Maximum number of profiles to return, most followed first. Each returned profile costs credits.',
	),
	simplifyField({ show: { resource: ['profile'], operation: ['search', 'acquire'] } }),
	searchOptions(
		search,
		[],
		[
			{ name: 'Least Followed First', value: 'followersCount:asc' },
			{ name: 'Most Followed First', value: 'followersCount:desc' },
			{ name: 'Recently Indexed First', value: 'createdAt:desc' },
			{ name: 'Recently Updated First', value: 'updatedAt:desc' },
		],
		'followersCount:desc',
	),
];
