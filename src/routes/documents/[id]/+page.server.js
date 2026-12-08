import { error, fail, redirect } from '@sveltejs/kit';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export async function load({ locals, params }) {
	requireAuth(locals);
	try {
		const res = await apiClient(locals).get(`/api/documents/${encodeURIComponent(params.id)}`);
		return { doc: res.data };
	} catch (err) {
		const { status, message } = handleApiError(err, 'Dokument konnte nicht geladen werden.');
		if (status === 404) error(404, 'Dokument nicht gefunden');
		if (status === 403) error(403, 'Kein Zugriff auf dieses Dokument');
		error(status >= 400 && status < 600 ? status : 502, message);
	}
}

export const actions = {
	update: async ({ locals, params, request }) => {
		requireAuth(locals);
		const data = await request.formData();
		const payload = {
			generatedTitle: String(data.get('generatedTitle') ?? '').trim(),
			category: String(data.get('category') ?? '').trim(),
			folderPath: String(data.get('folderPath') ?? '').trim(),
			aiSummary: String(data.get('aiSummary') ?? '').trim(),
			extractedText: String(data.get('extractedText') ?? '')
		};
		try {
			await apiClient(locals).put(`/api/documents/${encodeURIComponent(params.id)}`, payload);
			return { saveSuccess: 'Änderungen wurden gespeichert.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'Änderungen konnten nicht gespeichert werden.');
			return fail(status >= 400 && status < 600 ? status : 502, { saveError: message });
		}
	},

	reanalyze: async ({ locals, params }) => {
		requireAuth(locals);
		try {
			await apiClient(locals, { timeout: 120000 }).post(
				`/api/documents/${encodeURIComponent(params.id)}/reanalyze`
			);
			return { reanalyzeSuccess: 'Dokument wurde erneut mit KI analysiert.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'KI-Analyse konnte nicht ausgeführt werden.');
			return fail(status >= 400 && status < 600 ? status : 502, { reanalyzeError: message });
		}
	},

	delete: async ({ locals, params }) => {
		requireAuth(locals);
		try {
			await apiClient(locals).delete(`/api/documents/${encodeURIComponent(params.id)}`);
		} catch (err) {
			const { message } = handleApiError(err, 'Dokument konnte nicht gelöscht werden.');
			return fail(400, { deleteError: message });
		}
		redirect(303, '/documents');
	}
};
