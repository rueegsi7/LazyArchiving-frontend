import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export const load = async ({ locals }) => {
	requireAuth(locals);
	try {
		const res = await apiClient(locals).get('/api/folders/tree');
		return { tree: res.data ?? [] };
	} catch (err) {
		const { message } = handleApiError(err, 'Ordnerbaum konnte nicht geladen werden.');
		return { tree: [], loadError: message };
	}
};
