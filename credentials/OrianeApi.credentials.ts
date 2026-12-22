import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class OrianeApi implements ICredentialType {
	name = 'orianeApi';

	displayName = 'Oriane API';

	documentationUrl = 'https://github.com/oriane-xyz/n8n-nodes-oriane#credentials';

	icon: Icon = { light: 'file:../icons/oriane.svg', dark: 'file:../icons/oriane.dark.svg' };

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'Create a key on the <a href="https://app.oriane.xyz/billing/subscription?tab=api&utm_source=n8n&utm_medium=distribution">API page of your Oriane workspace</a>',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://connect.oriane.xyz/rest',
			url: '/workspace',
		},
	};
}
