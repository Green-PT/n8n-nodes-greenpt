import type { IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { request } from './operations';

type SearchResponse = {
	results: Array<{ title: string; link: string; snippet: string; relevant_content?: string }>;
};

type PageResponse = {
	data: {
		markdown: string;
		metadata?: {
			statusCode?: number;
			title?: string;
			description?: string;
			language?: string;
			sourceURL?: string;
		};
	};
};

type DocumentResponse = { document: { md_content: string | null } };

export async function searchWeb(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const query = this.getNodeParameter('search', itemIndex) as string;
	const options = this.getNodeParameter('searchOptions', itemIndex, {}) as {
		language?: string;
		maxResults?: number;
		fullPages?: boolean;
	};

	const { results } = await request<SearchResponse>(this, '/tools/websearch', {
		method: 'POST',
		body: {
			query,
			count: options.maxResults ?? 5,
			force_fetch: options.fullPages ?? false,
			...(options.language && { language: options.language }),
		},
		json: true,
	});

	return results.map(({ title, link, snippet, relevant_content }) => ({
		json: { title, link, content: relevant_content || snippet },
		pairedItem: { item: itemIndex },
	}));
}

export async function readWebPage(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const url = (this.getNodeParameter('pageUrl', itemIndex) as string).trim();

	const { data } = await request<PageResponse>(this, '/tools/crawl/scrape', {
		method: 'POST',
		body: {
			url: /^https?:\/\//i.test(url) ? url : `https://${url}`,
			formats: ['markdown'],
			onlyMainContent: true,
			blockAds: true,
		},
		json: true,
	});

	// A page that fails still comes back as a success, with the site's own status inside.
	const { statusCode, title, description, language, sourceURL } = data.metadata ?? {};
	if (statusCode !== undefined && statusCode >= 400) {
		throw new NodeOperationError(this.getNode(), `The page could not be opened (${statusCode})`, {
			itemIndex,
			description: 'Check the address',
		});
	}

	return [
		{
			json: { text: data.markdown, title, description, language, url: sourceURL },
			pairedItem: { item: itemIndex },
		},
	];
}

// The API marks where an image stood and writes & < > the way a web page does.
const plain = (text: string) =>
	text
		.replace(/<!-- image -->\s*/g, '')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
		.trim();

export async function readDocument(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const property = this.getNodeParameter('documentProperty', itemIndex) as string;
	const binary = this.helpers.assertBinaryData(itemIndex, property);
	const file = await this.helpers.getBinaryDataBuffer(itemIndex, property);

	// The API tells the kind of file by its name.
	const named = binary.fileName ?? 'document';
	const fileName =
		/\.[a-z]{2,8}$/i.test(named) || !binary.fileExtension
			? named
			: `${named}.${binary.fileExtension}`;

	const form = new FormData();
	form.append('files', new Blob([new Uint8Array(file)], { type: binary.mimeType }), fileName);
	form.append('to_formats', 'md');
	form.append('image_export_mode', 'placeholder');

	const raw = await request<string | DocumentResponse>(this, '/tools/documents/convert/file', {
		method: 'POST',
		body: form,
	});
	const response = typeof raw === 'string' ? (JSON.parse(raw) as DocumentResponse) : raw;

	return [
		{
			json: { text: plain(response.document.md_content ?? ''), fileName },
			pairedItem: { item: itemIndex },
		},
	];
}
