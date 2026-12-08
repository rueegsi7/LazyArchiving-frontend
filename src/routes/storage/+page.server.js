import { fail } from '@sveltejs/kit';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export const load = async ({ locals }) => {
	requireAuth(locals);
	const api = apiClient(locals);
	try {
		const [treeRes, summaryRes] = await Promise.all([
			api.get('/api/folders/tree'),
			api.get('/api/account/summary').catch(() => ({ data: null }))
		]);
		return { tree: treeRes.data ?? [], summary: summaryRes.data };
	} catch (err) {
		const { message } = handleApiError(err, 'Ordnerbaum konnte nicht geladen werden.');
		return { tree: [], summary: null, loadError: message };
	}
};

export const actions = {
	createFolder: async ({ locals, request }) => {
		requireAuth(locals);
		const data = await request.formData();
		const path = String(data.get('path') ?? '').trim();
		if (!path) {
			return fail(400, { folderError: 'Bitte einen Ordnerpfad eingeben.' });
		}
		try {
			await apiClient(locals).post('/api/folders', { path });
			return { folderSuccess: `Ordner «${path}» angelegt.` };
		} catch (err) {
			const { status, message } = handleApiError(err, 'Ordner konnte nicht erstellt werden.');
			return fail(status >= 400 && status < 600 ? status : 502, { folderError: message });
		}
	},
	updateWatch: async ({ locals, request }) => {
		requireAuth(locals);
		const data = await request.formData();
		const watchFolderNameRaw = String(data.get('watchFolderName') ?? '').trim();
		const watchFolderName = watchFolderNameRaw || null;
		const watchActive = String(data.get('watchActive') ?? '') === 'true';
		const addedUploads = Math.max(
			0,
			Number.parseInt(String(data.get('addedUploads') ?? '0'), 10) || 0
		);
		try {
			const res = await apiClient(locals).put('/api/account/watch-folder', {
				watchFolderName,
				watchActive,
				addedUploads
			});
			return { watchSuccess: true, summary: res.data };
		} catch (err) {
			const { status, message } = handleApiError(
				err,
				'Auto-Upload-Status konnte nicht gespeichert werden.'
			);
			return fail(status >= 400 && status < 600 ? status : 502, { watchError: message });
		}
	}
};
