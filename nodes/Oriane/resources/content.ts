import type { INodeProperties } from 'n8n-workflow';

import {
	boundFilter,
	dateFilter,
	listFilter,
	maxResultsField,
	offsetOption,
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

const search = { resource: ['content'], operation: ['search'] };
const acquire = { resource: ['content'], operation: ['acquire', 'acquireTask'] };

const formatsFilter: INodeProperties = {
	displayName: 'Formats',
	name: 'formats',
	type: 'multiOptions',
	options: [
		{ name: 'Carousel', value: 'carousel' },
		{ name: 'Image', value: 'image' },
		{ name: 'Video', value: 'video' },
	],
	default: [],
	description: 'Only contents of these formats',
	routing: { send: { type: 'body', property: 'filters.format.includes' } },
};
const minViews = boundFilter(
	'Min Views',
	'minViews',
	'viewsCount.min',
	'Only contents with at least this many views',
);
const publishedAfter = dateFilter(
	'Published After',
	'publishedAfter',
	'publishedAt.after',
	'Only contents published at or after this date',
);
const publishedBefore = dateFilter(
	'Published Before',
	'publishedBefore',
	'publishedAt.before',
	'Only contents published at or before this date',
);

export const contentOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['content'] } },
		options: [
			{
				name: 'Acquire',
				value: 'acquire',
				description:
					'Fetch posts, or the latest posts of accounts, live from Instagram, TikTok and YouTube',
				action: 'Acquire contents live',
				routing: {
					request: { method: 'POST', url: '/contents/acquire', body: { operator: 'and' } },
				},
			},
			{
				name: 'Acquire in Background',
				value: 'acquireTask',
				description:
					'Start a task that fetches many posts live, then read them with Task > Get Results',
				action: 'Acquire contents in background',
				routing: {
					request: { method: 'POST', url: '/contents/acquire/task', body: { operator: 'and' } },
					output: unwrap,
				},
			},
			{
				name: 'Search',
				value: 'search',
				description:
					'Search indexed posts by caption, speech, on-screen text, hashtags, mentions, visual similarity and metrics',
				action: 'Search contents',
				routing: {
					request: { method: 'POST', url: '/contents/search', body: { operator: 'and' } },
				},
			},
		],
		default: 'search',
	},
];

export const contentFields: INodeProperties[] = [
	...queryFields(
		search,
		'/contents/search',
		'{\n  "operator": "or",\n  "queries": [\n    { "operator": "and", "filters": { "caption": { "includesFuzzy": { "values": ["skincare routine"] } } } },\n    { "operator": "and", "filters": { "transcript": { "includesFuzzy": { "values": ["skincare routine"] } } } }\n  ]\n}',
	),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { ...search, queryMode: ['fields'] } },
		options: [
			listFilter(
				'Author Handles',
				'authorHandles',
				'profileHandle.exactMatch.values',
				'e.g. nike, adidas',
				'Only contents posted by these accounts, separated by commas',
				withoutPrefix,
			),
			textFilter(
				'Caption Contains',
				'captionContains',
				'caption',
				'e.g. skincare routine',
				'Words that must all appear in the caption, in any order',
			),
			listFilter(
				'Caption Languages',
				'captionLanguages',
				'captionLanguage.includes',
				'e.g. en, fr',
				'Only contents whose caption is in one of these ISO 639-1 languages, separated by commas',
			),
			listFilter(
				'Countries',
				'countries',
				'locationCountryCode.includes',
				'e.g. US, FR',
				'Only contents located in one of these ISO 3166-1 alpha-2 countries, separated by commas',
				'.toUpperCase()',
			),
			formatsFilter,
			listFilter(
				'Hashtags',
				'hashtags',
				'hashtags.exactMatch.values',
				'e.g. skincare, glowup',
				'Only contents with one of these hashtags, separated by commas',
				withoutPrefix,
			),
			listFilter(
				'Mentioned Handles',
				'mentionedHandles',
				'mentionHandles.exactMatch.values',
				'e.g. sephora',
				'Only contents that mention or tag one of these accounts, separated by commas',
				withoutPrefix,
			),
			boundFilter(
				'Min Author Followers',
				'minAuthorFollowers',
				'profileFollowersCount.min',
				'Only contents whose author has at least this many followers',
			),
			minViews,
			textFilter(
				'On-Screen Text Contains',
				'onScreenTextContains',
				'onScreenText',
				'e.g. limited offer',
				'Words that must all appear in the text shown on screen, in any order',
			),
			platformsFilter('Only contents on these platforms'),
			publishedAfter,
			publishedBefore,
			textFilter(
				'Spoken Words Contain',
				'spokenWordsContain',
				'transcript',
				'e.g. best moisturizer',
				'Words that must all be said in the video, in any order. Transcripts exist for videos with at least 5,000 views.',
			),
			{
				displayName: 'Visually Similar to Asset ID',
				name: 'visuallySimilarTo',
				type: 'string',
				default: '',
				placeholder: 'e.g. ast_BRtlOgpANBlNeiEiVmmghOFMmQVz',
				description:
					'Only contents whose frames look like this asset, created with Asset > Create. Frames exist for videos of the last 90 days with at least 20,000 views.',
				routing: {
					send: {
						type: 'body',
						property: 'filters.visualSimilarity.includes.values',
						value: '={{ [{ assetId: $value }] }}',
					},
				},
			},
		],
	},
	{
		displayName: 'Acquire By',
		name: 'target',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Author Handles',
				value: 'profileHandle',
				description: 'The latest posts of these accounts',
			},
			{
				name: 'Author Platform IDs',
				value: 'profilePlatformId',
				description: 'The latest posts of the accounts with these IDs on the platform',
			},
			{
				name: 'Content Platform IDs',
				value: 'platformId',
				description: 'The posts with these IDs on the platform, as in their URL',
			},
			{
				name: 'Oriane Author IDs',
				value: 'profileId',
				description: 'The latest posts of the profiles with these Oriane IDs',
			},
			{
				name: 'Oriane Content IDs',
				value: 'id',
				description: 'The contents with these Oriane IDs',
			},
		],
		default: 'profileHandle',
		displayOptions: { show: acquire },
	},
	...targetFields(
		acquire,
		'profileHandle',
		['platformId', 'profilePlatformId'],
		['id', 'profileId'],
	),
	{
		displayName: 'Contents per Account',
		name: 'contentsPerAccount',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 100 },
		default: 20,
		description:
			'Maximum number of latest posts to fetch for each account. Each fetched post costs credits.',
		displayOptions: {
			show: {
				resource: ['content'],
				operation: ['acquireTask'],
				target: ['profileHandle', 'profilePlatformId', 'profileId'],
			},
		},
		routing: { send: { type: 'query', property: 'limit' } },
	},
	{
		displayName: 'Filters',
		name: 'acquireFilters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: acquire },
		options: [formatsFilter, minViews, publishedAfter, publishedBefore],
	},
	projectionField(
		{ show: { resource: ['content'], operation: ['search', 'acquire', 'acquireTask'] } },
		'How much of each content to return. Richer projections cost more credits per content, see Account > Get Pricing. Basic has the caption, metrics, hashtags, mentions and media links. Default adds transcripts, on-screen text, audio, location, sentiment and author details. Full adds frames, timestamped transcript chunks and popular comments.',
	),
	maxResultsField(
		{ show: search },
		100,
		10,
		'Maximum number of contents to return. Each returned content costs credits.',
	),
	maxResultsField(
		{ show: { resource: ['content'], operation: ['acquire'] } },
		50,
		10,
		'Maximum number of contents to return, newest first. Each returned content costs credits. Up to 50 with the Basic projection, 15 otherwise.',
	),
	simplifyField({ show: { resource: ['content'], operation: ['search', 'acquire'] } }),
	searchOptions(
		search,
		[
			{
				displayName: 'AI Search Anchor',
				name: 'aiSearchAnchor',
				type: 'string',
				default: '',
				description:
					'The aiSearchAnchor returned with the first page of a visual similarity search. Send it with the later pages so that their scores stay consistent.',
				routing: { send: { type: 'query', property: 'aiSearchAnchor' } },
			},
		],
		[
			{ name: 'Most Engaging First', value: 'engagementRatePerViews:desc' },
			{ name: 'Most Followed Author First', value: 'profileFollowersCount:desc' },
			{ name: 'Most Interactions First', value: 'interactionsCount:desc' },
			{ name: 'Most Relevant Transcript First', value: 'transcriptRelevance:desc' },
			{ name: 'Most Viewed First', value: 'viewsCount:desc' },
			{ name: 'Most Visually Similar First', value: 'visualSimilarity:desc' },
			{ name: 'Newest First', value: 'publishedAt:desc' },
			{ name: 'Oldest First', value: 'publishedAt:asc' },
		],
		'publishedAt:desc',
	),
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { resource: ['content'], operation: ['acquire'] } },
		options: [offsetOption],
	},
];
