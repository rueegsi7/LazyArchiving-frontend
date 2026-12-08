import { apiClient } from '#lib/server/api.js';

export const load = async ({ locals }) => {
	const isAuthenticated = locals.isAuthenticated || false;
	let accountSummary = null;

	if (isAuthenticated && locals.jwt_token) {
		try {
			const res = await apiClient(locals).get('/api/account/summary');
			accountSummary = res.data;
		} catch {
			accountSummary = null;
		}
	}

	return {
		user: locals.user || {},
		isAuthenticated,
		accountSummary
	};
};
