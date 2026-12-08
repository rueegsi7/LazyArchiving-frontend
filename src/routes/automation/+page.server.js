import { fail } from '@sveltejs/kit';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';
import { placeholders as fallbackPlaceholders } from '#lib/dummy.js';

export const load = async ({ locals }) => {
	requireAuth(locals);
	const api = apiClient(locals);
	try {
		const [rulesRes, placeholdersRes] = await Promise.all([
			api.get('/api/naming-rules'),
			api.get('/api/naming-rules/placeholders').catch(() => ({ data: fallbackPlaceholders }))
		]);
		return {
			rules: rulesRes.data ?? [],
			placeholders: placeholdersRes.data ?? fallbackPlaceholders
		};
	} catch (err) {
		const { message } = handleApiError(err, 'Benennungsregeln konnten nicht geladen werden.');
		return {
			rules: [],
			placeholders: fallbackPlaceholders,
			loadError: message
		};
	}
};

export const actions = {
	save: async ({ locals, request }) => {
		requireAuth(locals);
		const data = await request.formData();
		const id = String(data.get('id') ?? '').trim();
		const payload = {
			name: String(data.get('name') ?? '').trim(),
			targetCategory: String(data.get('targetCategory') ?? '').trim(),
			namePattern: String(data.get('namePattern') ?? '').trim(),
			folderPathPattern: String(data.get('folderPathPattern') ?? '').trim(),
			priority: Number(data.get('priority') ?? 1) || 1,
			active: data.get('active') === 'on' || data.get('active') === 'true'
		};

		try {
			if (id) {
				await apiClient(locals).put(`/api/naming-rules/${encodeURIComponent(id)}`, payload);
				return { success: 'Benennungsregel wurde aktualisiert.' };
			} else {
				await apiClient(locals).post('/api/naming-rules', payload);
				return { success: 'Benennungsregel wurde erstellt.' };
			}
		} catch (err) {
			const { status, message } = handleApiError(err, 'Benennungsregel konnte nicht gespeichert werden.');
			return fail(status >= 400 && status < 600 ? status : 502, { error: message });
		}
	},

	delete: async ({ locals, request }) => {
		requireAuth(locals);
		const data = await request.formData();
		const id = String(data.get('id') ?? '').trim();
		if (!id) {
			return fail(400, { error: 'Keine Regel ausgewählt.' });
		}
		try {
			await apiClient(locals).delete(`/api/naming-rules/${encodeURIComponent(id)}`);
			return { deleted: true, success: 'Benennungsregel wurde gelöscht.' };
		} catch (err) {
			const { status, message } = handleApiError(err, 'Benennungsregel konnte nicht gelöscht werden.');
			return fail(status >= 400 && status < 600 ? status : 502, { error: message });
		}
	}
};
