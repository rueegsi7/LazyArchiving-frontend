import axios from 'axios';
import { API_BASE_URL } from '$app/env/private';

export async function GET({ params }) {
	const token = encodeURIComponent(params.token);
	try {
		const fileRes = await axios.get(`${API_BASE_URL}/api/public/share/${token}/download`, {
			responseType: 'arraybuffer',
			timeout: 60000
		});
		const contentType = String(fileRes.headers['content-type'] || 'application/octet-stream');
		const contentDisposition = fileRes.headers['content-disposition'] || 'attachment';
		return new Response(fileRes.data, {
			headers: {
				'Content-Type': contentType,
				'Content-Disposition': contentDisposition,
				'Cache-Control': 'no-store'
			}
		});
	} catch (err) {
		const status = err?.response?.status ?? 502;
		return new Response('Datei konnte nicht heruntergeladen werden.', { status });
	}
}
