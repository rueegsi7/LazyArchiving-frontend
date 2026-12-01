import { fail } from '@sveltejs/kit';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

const VALID_STATES = new Set(['UPLOADED', 'PROCESSING', 'COMPLETED', 'FAILED']);

export async function load({ locals, url }) {
	const jwt_token = locals.jwt_token;
	const user_info = locals.user;

	if (!jwt_token || !user_info?.user_roles?.includes('admin')) {
		return { allDocuments: [], stats: {}, selectedState: '' };
	}

	const rawState = url.searchParams.get('state') || '';
	const selectedState = VALID_STATES.has(rawState) ? rawState : '';
	const api = apiClient(locals);

	try {
		const docsPath = selectedState
			? `/api/documents/status/${selectedState}`
			: '/api/documents/admin/all';
		const [docsRes, statsRes] = await Promise.all([
			api.get(docsPath),
			api.get('/api/documents/stats')
		]);

		return {
			allDocuments: docsRes.data ?? [],
			stats: statsRes.data ?? {},
			selectedState
		};
	} catch (err) {
		const { message } = handleApiError(err, 'Admin-Daten konnten nicht geladen werden.');
		return { allDocuments: [], stats: {}, selectedState, loadError: message };
	}
}

export const actions = {
	assign: async ({ request, locals }) => {
		requireAuth(locals);
		if (!locals.user?.user_roles?.includes('admin')) {
			return fail(403, { error: 'Keine Berechtigung.' });
		}
		const form = await request.formData();
		const documentId = String(form.get('documentId') || '').trim();
		const userEmail = String(form.get('userEmail') || '').trim();
		if (!documentId || !userEmail) {
			return fail(400, { error: 'Dokument-ID und Benutzer-E-Mail sind erforderlich.' });
		}
		try {
			await apiClient(locals).put('/api/service/assigndocument', { documentId, userEmail });
			return { success: 'Dokument wurde zugewiesen.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'Zuweisung fehlgeschlagen.');
			if (status === 400) {
				return fail(400, { error: 'Aktion nicht möglich (Status oder Besitzer passt nicht).' });
			}
			return fail(status >= 400 && status < 600 ? status : 502, { error: message });
		}
	},

	complete: async ({ request, locals }) => {
		requireAuth(locals);
		if (!locals.user?.user_roles?.includes('admin')) {
			return fail(403, { error: 'Keine Berechtigung.' });
		}
		const form = await request.formData();
		const documentId = String(form.get('documentId') || '').trim();
		const userEmail = String(form.get('userEmail') || '').trim();
		if (!documentId || !userEmail) {
			return fail(400, { error: 'Dokument-ID und Benutzer-E-Mail sind erforderlich.' });
		}
		try {
			await apiClient(locals).put('/api/service/completedocument', { documentId, userEmail });
			return { success: 'Dokument wurde abgeschlossen.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'Abschluss fehlgeschlagen.');
			if (status === 400) {
				return fail(400, { error: 'Aktion nicht möglich (Status oder Besitzer passt nicht).' });
			}
			return fail(status >= 400 && status < 600 ? status : 502, { error: message });
		}
	},

	deleteDocument: async ({ request, locals }) => {
		requireAuth(locals);
		if (!locals.user?.user_roles?.includes('admin')) {
			return fail(403, { error: 'Keine Berechtigung.' });
		}
		const form = await request.formData();
		const documentId = String(form.get('documentId') || '').trim();
		if (!documentId) {
			return fail(400, { error: 'Dokument-ID fehlt.' });
		}
		try {
			await apiClient(locals).delete(`/api/documents/${encodeURIComponent(documentId)}`);
			return { success: 'Dokument wurde gelöscht.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'Dokument konnte nicht gelöscht werden.');
			return fail(status >= 400 && status < 600 ? status : 502, { error: message });
		}
	}
};
