import type { INodeProperties } from 'n8n-workflow';

import { limitField, returnAllField, unwrap, unwrapPage } from './fields';

const getMany = { resource: ['task'], operation: ['getAll'] };
const getResults = { resource: ['task'], operation: ['getResults'] };

export const taskOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['task'] } },
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get the status, counts and credits consumed of an acquisition task',
				action: 'Get a task',
				routing: {
					request: { method: 'GET', url: '=/tasks/{{ toPathSegment($parameter.taskId) }}' },
					output: unwrap,
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many acquisition tasks of the workspace',
				action: 'Get many tasks',
				routing: {
					request: { method: 'GET', url: '/tasks', arrayFormat: 'repeat' },
					output: unwrapPage('data'),
				},
			},
			{
				name: 'Get Results',
				value: 'getResults',
				description: 'Get the contents or profiles acquired by a finished task, already paid for',
				action: 'Get the results of a task',
				routing: {
					request: {
						method: 'GET',
						url: '=/{{ $parameter.taskType }}/acquire/task/{{ toPathSegment($parameter.taskId) }}',
					},
					output: unwrapPage('data.results'),
				},
			},
		],
		default: 'get',
	},
];

export const taskFields: INodeProperties[] = [
	{
		displayName: 'Task Type',
		name: 'taskType',
		type: 'options',
		options: [
			{ name: 'Content Acquisition', value: 'contents' },
			{ name: 'Profile Acquisition', value: 'profiles' },
		],
		default: 'contents',
		description: 'Whether the task acquires contents or profiles',
		displayOptions: { show: getResults },
	},
	{
		displayName: 'Task ID',
		name: 'taskId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. tsk_Qw8Bk3G8dLWNUbw293cvzbXJ4dsB',
		description: 'The taskId returned when the task was created',
		displayOptions: { show: { resource: ['task'], operation: ['get', 'getResults'] } },
	},
	returnAllField({ show: getResults }, 'data.results'),
	limitField({ show: getResults }),
	returnAllField({ show: getMany }, 'data'),
	limitField({ show: getMany }),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: getMany },
		options: [
			{
				displayName: 'Statuses',
				name: 'statuses',
				type: 'multiOptions',
				options: [
					{ name: 'Completed With Failures', value: 'completed_with_failures' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Processing', value: 'processing' },
					{ name: 'Successful', value: 'successful' },
				],
				default: [],
				description: 'Only tasks in one of these statuses',
				routing: { send: { type: 'query', property: 'statuses' } },
			},
			{
				displayName: 'Types',
				name: 'types',
				type: 'multiOptions',
				options: [
					{ name: 'Content Acquisition', value: 'acquire_contents' },
					{ name: 'Profile Acquisition', value: 'acquire_profiles' },
				],
				default: [],
				description: 'Only tasks of these types',
				routing: { send: { type: 'query', property: 'types' } },
			},
		],
	},
];
