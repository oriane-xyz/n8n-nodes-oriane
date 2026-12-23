import { type INodeType, type INodeTypeDescription, NodeConnectionTypes } from 'n8n-workflow';

import { accountOperations } from './resources/account';
import { withAgentDefaults } from './resources/agent';
import { assetFields, assetOperations } from './resources/asset';
import { contentFields, contentOperations } from './resources/content';
import { profileFields, profileOperations } from './resources/profile';
import { taskFields, taskOperations } from './resources/task';

export class Oriane implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Oriane',
		name: 'oriane',
		icon: { light: 'file:../../icons/oriane.svg', dark: 'file:../../icons/oriane.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{ $parameter["operation"] + ": " + $parameter["resource"] }}',
		description: 'Search and fetch Instagram, TikTok and YouTube posts and creator profiles',
		defaults: {
			name: 'Oriane',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'orianeApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://connect.oriane.xyz/rest',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Asset', value: 'asset' },
					{ name: 'Content', value: 'content' },
					{ name: 'Profile', value: 'profile' },
					{ name: 'Task', value: 'task' },
				],
				default: 'content',
			},
			...contentOperations,
			...withAgentDefaults(contentFields),
			...profileOperations,
			...withAgentDefaults(profileFields),
			...taskOperations,
			...taskFields,
			...assetOperations,
			...withAgentDefaults(assetFields),
			...accountOperations,
		],
	};
}
