import { requireAuth } from '#lib/server/api.js';

export const load = async ({ locals }) => {
	requireAuth(locals);
	return {};
};
