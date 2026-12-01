import { apiClient, handleApiError } from '#lib/server/api.js';

export async function load({ locals }) {
	if (!locals.isAuthenticated || !locals.jwt_token) return {};
	const api = apiClient(locals);
	try {
		const [recentRes, completedRes] = await Promise.all([
			api.get('/api/documents', { params: { pageNumber: 1, pageSize: 100 } }),
			api.get('/api/documents', { params: { pageNumber: 1, pageSize: 1, state: 'COMPLETED' } })
		]);
		const archived = recentRes.data.totalElements ?? recentRes.data.page?.totalElements ?? 0;
		const aiAnalyzed = completedRes.data.totalElements ?? completedRes.data.page?.totalElements ?? 0;
		const recent = [...(recentRes.data.content ?? [])]
			.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
			.slice(0, 4);
		return {
			stats: { archived, aiAnalyzed },
			recent
		};
	} catch (err) {
		const { message } = handleApiError(err, 'Dashboard-Daten konnten nicht geladen werden.');
		return { stats: { archived: 0, aiAnalyzed: 0 }, recent: [], loadError: message };
	}
}
