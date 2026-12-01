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
