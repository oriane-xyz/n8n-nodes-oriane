import type { INodeProperties } from 'n8n-workflow';

import { unwrap } from './fields';

export const accountOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['account'] } },
		options: [
			{
				name: 'Get Pricing',
				value: 'getPricing',
				description: 'Get the credits that each search, acquisition and asset costs. Free.',
				action: 'Get the pricing',
				routing: { request: { method: 'GET', url: '/wallet/pricing' }, output: unwrap },
			},
			{
				name: 'Get Wallet',
				value: 'getWallet',
				description: 'Get the credit balance of the workspace. Free.',
				action: 'Get the wallet',
				routing: { request: { method: 'GET', url: '/wallet' }, output: unwrap },
			},
			{
				name: 'Get Workspace',
				value: 'getWorkspace',
				description: 'Get the workspace of the API key. Free.',
				action: 'Get the workspace',
				routing: { request: { method: 'GET', url: '/workspace' }, output: unwrap },
			},
		],
		default: 'getWallet',
	},
];
