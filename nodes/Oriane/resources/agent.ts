import type { INodeProperties } from 'n8n-workflow';

const fromAgent = (key: string, type: 'json' | 'number' | 'string', description: string) =>
	`={{ /*n8n-auto-generated-fromAI-override*/ $fromAI('${key}', \`${description}\`, '${type}') }}`;

const queryTree = (example: string, filters: string) =>
	`Query tree such as ${example}. Combine trees with { "operator": "or", "queries": [...] }. Send only the filters you need. Text filters take includesExactly (exact phrase), includesFuzzy (all words, any order) or excludesExactly with { "values": [...] }: ${filters}`;

const agentDefaults: Record<string, INodeProperties['default']> = {
	'content.search.queryMode': 'json',
	'content.search.query': fromAgent(
		'query',
		'json',
		queryTree(
			'{ "operator": "and", "filters": { "platform": { "includes": ["tiktok"] }, "transcript": { "includesExactly": { "values": ["iced matcha"] } }, "publishedAt": { "after": "2026-01-31T00:00:00Z" }, "viewsCount": { "min": 100000 } } }',
			'caption, transcript (spoken words), onScreenText, title, hashtags, mentionHandles, profileHandle. List filters take includes or excludes: platform (instagram, tiktok, youtube), format (video, image, carousel), captionLanguage (en), locationCountryCode (US). Range filters take min or max: viewsCount, interactionsCount, profileFollowersCount. To find videos that look like a picture or a description, create an asset first, then send { "operator": "and", "filters": { "visualSimilarity": { "includes": { "values": [{ "assetId": "ast_..." }] } } } }',
		),
	),
	'content.search.maxResults': fromAgent(
		'maxResults',
		'number',
		'From 1 to 100, each costs credits',
	),
	'content.search.options': {
		sort: fromAgent(
			'sort',
			'string',
			'viewsCount:desc, publishedAt:desc, interactionsCount:desc, engagementRatePerViews:desc, or visualSimilarity:desc with a visualSimilarity filter',
		),
	},
	'profile.search.queryMode': 'json',
	'profile.search.query': fromAgent(
		'query',
		'json',
		queryTree(
			'{ "operator": "and", "filters": { "platform": { "includes": ["instagram"] }, "bio": { "includesFuzzy": { "values": ["skincare"] } }, "followersCount": { "min": 10000, "max": 500000 } } }',
			'bio, displayName, handle, locationCompleteAddress. List filters take includes or excludes: platform (instagram, tiktok, youtube), language (en). Boolean: isVerified',
		),
	),
	'profile.search.maxResults': fromAgent(
		'maxResults',
		'number',
		'From 1 to 100, each costs credits',
	),
	'profile.search.options': {
		sort: fromAgent('sort', 'string', 'followersCount:desc or followersCount:asc'),
	},
	'asset.create.imageUrl': fromAgent('imageUrl', 'string', 'Public HTTPS URL of the picture'),
	'asset.create.text': fromAgent('text', 'string', 'What the videos should show'),
};

export const withAgentDefaults = (properties: INodeProperties[]): INodeProperties[] =>
	properties.flatMap((property) => {
		const { show, hide } = property.displayOptions ?? {};
		const key = `${show?.resource?.[0]}.${show?.operation?.[0]}.${property.name}`;
		if (!(key in agentDefaults)) return [property];
		return [
			{ ...property, displayOptions: { show, hide: { ...hide, '@tool': [true] } } },
			{
				...property,
				default: agentDefaults[key],
				displayOptions: { show: { ...show, '@tool': [true] }, hide },
			},
		];
	});
