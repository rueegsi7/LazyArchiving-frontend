import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export async function GET({ locals, params, url }) {
	requireAuth(locals);
	const id = encodeURIComponent(params.id);
	const client = apiClient(locals, { timeout: 60000 });
	try {
		const [fileRes, metaRes] = await Promise.all([
			client.get(`/api/documents/${id}/download`, { responseType: 'arraybuffer' }),
			client.get(`/api/documents/${id}`).catch(() => null)
		]);
		const contentType = String(fileRes.headers['content-type'] || 'application/octet-stream');
		const filename = metaRes?.data?.originalFilename || 'dokument';
		const disposition = url.searchParams.get('inline') === '1' ? 'inline' : 'attachment';
		return new Response(fileRes.data, {
			headers: {
				'Content-Type': contentType,
				'Content-Disposition': `${disposition}; filename*=UTF-8''${encodeURIComponent(filename)}`,
				'Cache-Control': 'private, no-store'
			}
		});
	} catch (err) {
		const { status, message } = handleApiError(err, 'Datei konnte nicht geladen werden.');
		const code = status === 403 || status === 404 ? status : 502;
		return new Response(message, { status: code });
	}
}
