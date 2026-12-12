import { apiClient, handleApiError } from '#lib/server/api.js';

export async function load({ locals }) {
	if (!locals.isAuthenticated || !locals.jwt_token) return {};
	const api = apiClient(locals);
	try {
		const [recentRes, completedRes, sharesRes, rulesRes, summaryRes] = await Promise.all([
			api.get('/api/documents', { params: { pageNumber: 1, pageSize: 100 } }),
			api.get('/api/documents', { params: { pageNumber: 1, pageSize: 1, state: 'COMPLETED' } }),
			api.get('/api/shares').catch(() => ({ data: [] })),
			api.get('/api/naming-rules').catch(() => ({ data: [] })),
			api.get('/api/account/summary').catch(() => ({ data: null }))
		]);
		const archived = recentRes.data.totalElements ?? recentRes.data.page?.totalElements ?? 0;
		const aiAnalyzed = completedRes.data.totalElements ?? completedRes.data.page?.totalElements ?? 0;
		const activeShares = (sharesRes.data ?? []).length;
		const rules = (rulesRes.data ?? []).length;
		const recent = [...(recentRes.data.content ?? [])]
			.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
			.slice(0, 4);
		return {
			stats: { archived, aiAnalyzed, activeShares, rules },
			recent,
			summary: summaryRes.data
		};
	} catch (err) {
		const { message } = handleApiError(err, 'Dashboard-Daten konnten nicht geladen werden.');
		return {
			stats: { archived: 0, aiAnalyzed: 0, activeShares: 0, rules: 0 },
			recent: [],
			summary: null,
			loadError: message
		};
	}
}
