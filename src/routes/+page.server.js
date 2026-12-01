import { apiClient, handleApiError } from '#lib/server/api.js';

export async function load({ locals }) {
	if (!locals.isAuthenticated || !locals.jwt_token) return {};
	const api = apiClient(locals);
	try {
		const [recentRes, completedRes] = await Promise.all([
			api.get('/api/documents', { params: { pageNumber: 1, pageSize: 100 } }),
			api.get('/api/documents', { params: { pageNumber: 1, pageSize: 1, state: 'COMPLETED' } })
		]);
		const total = (r) => r.data.totalElements ?? r.data.page?.totalElements ?? 0;
		const recent = [...(recentRes.data.content ?? [])]
			.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
			.slice(0, 4);
		return {
			stats: { archived: total(recentRes), aiAnalyzed: total(completedRes) },
			recent
		};
	} catch (err) {
		const { message } = handleApiError(err, 'Dashboard-Daten konnten nicht geladen werden.');
		return { stats: { archived: 0, aiAnalyzed: 0 }, recent: [], loadError: message };
	}
}
