import type { INodeProperties } from 'n8n-workflow';

import { unwrap } from './fields';

const create = { resource: ['asset'], operation: ['create'] };

export const assetOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['asset'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				description:
					'Create an image or text asset to search contents that look like it. Each asset costs credits.',
				action: 'Create an asset',
				routing: { request: { method: 'POST', url: '/assets' }, output: unwrap },
			},
		],
		default: 'create',
	},
];

export const assetFields: INodeProperties[] = [
	{
		displayName: 'Type',
		name: 'assetType',
		type: 'options',
		options: [
			{
				name: 'Image URL',
				value: 'image',
				description: 'A public HTTPS image to look for',
				routing: { send: { type: 'body', property: 'type', value: 'image' } },
			},
			{
				name: 'Text',
				value: 'text',
				description: 'A description of what to look for, such as "a red sports car on a beach"',
				routing: { send: { type: 'body', property: 'type', value: 'text' } },
			},
		],
		default: 'image',
		displayOptions: { show: create },
	},
	{
		displayName: 'Image URL',
		name: 'imageUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. https://example.com/product.jpg',
		description: 'Public HTTPS URL of a JPEG, PNG or WebP image of at most 20 MiB',
		displayOptions: { show: { ...create, assetType: ['image'] } },
		routing: {
			send: { type: 'body', property: 'image', value: '={{ { type: "url", url: $value } }}' },
		},
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. a red sports car on a beach',
		description: 'What the contents should show',
		displayOptions: { show: { ...create, assetType: ['text'] } },
		routing: { send: { type: 'body', property: 'text' } },
	},
];
