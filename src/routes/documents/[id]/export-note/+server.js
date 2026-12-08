import { error } from '@sveltejs/kit';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export async function GET({ locals, params }) {
	requireAuth(locals);
	try {
		const res = await apiClient(locals, { responseType: 'arraybuffer' }).get(
			`/api/documents/${encodeURIComponent(params.id)}/export-note`
		);
		const headers = new Headers();
		headers.set(
			'content-type',
			String(res.headers['content-type'] || 'text/markdown; charset=UTF-8')
		);
		if (res.headers['content-disposition']) {
			headers.set('content-disposition', String(res.headers['content-disposition']));
		}
		return new Response(res.data, { status: 200, headers });
	} catch (err) {
		const { status, message } = handleApiError(err, 'Notiz-Export fehlgeschlagen.');
		error(status >= 400 && status < 600 ? status : 502, message);
	}
}
