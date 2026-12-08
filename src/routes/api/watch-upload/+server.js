import { json } from '@sveltejs/kit';
import { apiClient, handleApiError } from '#lib/server/api.js';

export async function POST({ locals, request }) {
	if (!locals.isAuthenticated || !locals.jwt_token) {
		return json({ error: 'Nicht angemeldet' }, { status: 401 });
	}
	try {
		const incoming = await request.formData();
		const file = incoming.get('file');
		if (!file || typeof file === 'string') {
			return json({ error: 'Keine Datei übergeben' }, { status: 400 });
		}
		const formData = new FormData();
		formData.append('file', file, file.name);
		const res = await apiClient(locals, { timeout: 120000 }).post('/api/documents/upload', formData);
		return json(res.data, { status: 201 });
	} catch (err) {
		const { status, message } = handleApiError(err, 'Auto-Upload fehlgeschlagen.');
		return json({ error: message }, { status: status >= 400 && status < 600 ? status : 502 });
	}
}
