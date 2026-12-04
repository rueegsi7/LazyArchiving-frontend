import { fail } from '@sveltejs/kit';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export const load = async ({ locals }) => {
	requireAuth(locals);
	try {
		const [sharesRes, docsRes] = await Promise.all([
			apiClient(locals).get('/api/shares'),
			apiClient(locals).get('/api/documents?pageNumber=1&pageSize=100')
		]);
		return {
			shares: sharesRes.data ?? [],
			documents: docsRes.data?.content ?? docsRes.data ?? []
		};
	} catch (err) {
		const { message } = handleApiError(err, 'Daten konnten nicht geladen werden.');
		return {
			shares: [],
			documents: [],
			loadError: message
		};
	}
};

export const actions = {
	create: async ({ locals, request }) => {
		requireAuth(locals);
		const data = await request.formData();
		const payload = {
			documentId: String(data.get('documentId') ?? '').trim(),
			recipientEmail: String(data.get('recipientEmail') ?? '').trim(),
			expiresInHours: Number(data.get('expiresInHours') ?? 24),
			maxViews: Number(data.get('maxViews') ?? 1)
		};
		try {
			await apiClient(locals).post('/api/shares', payload);
			return { success: 'One-Time-Link wurde erstellt und per E-Mail versendet.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'One-Time-Link konnte nicht erstellt werden.');
			if (status === 400) {
				return fail(400, { error: 'Bitte eine gültige, nicht-temporäre E-Mail-Adresse verwenden.' });
			}
			if (status === 503) {
				return fail(503, { error: 'E-Mail-Validierung ist momentan nicht verfügbar. Bitte später erneut versuchen.' });
			}
			return fail(status >= 400 && status < 600 ? status : 502, { error: message });
		}
	},

	revoke: async ({ locals, request, url }) => {
		requireAuth(locals);
		const data = await request.formData();
		const id = String(data.get('id') ?? url.searchParams.get('id') ?? '').trim();
		try {
			await apiClient(locals).delete(`/api/shares/${encodeURIComponent(id)}`);
			return { success: 'One-Time-Link wurde widerrufen.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'One-Time-Link konnte nicht widerrufen werden.');
			return fail(status >= 400 && status < 600 ? status : 502, { error: message });
		}
	}
};
