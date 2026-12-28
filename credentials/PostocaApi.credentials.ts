import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PostocaApi implements ICredentialType {
	name = 'postocaApi';

	displayName = 'Postoca API';

	icon: Icon = { light: 'file:../icons/postoca.svg', dark: 'file:../icons/postoca.dark.svg' };

	documentationUrl = 'https://postoca.com.br/docs/autenticacao';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'pst_...',
			description:
				'Create it in Postoca under "API e MCP". Use a write key to create posts. To approve and publish, the key must be created by an owner or admin.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://postoca.com.br',
			required: true,
			description: 'Address of Postoca. Keep the default unless support tells you to change it.',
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
			baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}/api/v1',
			url: '/usage',
		},
	};
}
