import { fail } from '@sveltejs/kit';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export const load = async ({ locals }) => {
	requireAuth(locals);
	try {
		const res = await apiClient(locals).get('/api/account/summary');
		return { summary: res.data };
	} catch (err) {
		const { message } = handleApiError(err, 'Kontodaten konnten nicht geladen werden.');
		return { summary: null, loadError: message };
	}
};

export const actions = {
	redeemVoucher: async ({ locals, request }) => {
		requireAuth(locals);
		const data = await request.formData();
		const code = String(data.get('code') ?? '').trim();
		if (!code) {
			return fail(400, { voucherError: 'Bitte einen Gutscheincode eingeben.' });
		}
		try {
			const res = await apiClient(locals).post('/api/account/voucher/redeem', { code });
			return {
				voucherSuccess: `Gutschein «${code.toUpperCase()}» erfolgreich eingelöst! Neues Limit: ${res.data.quotaLimit} Analysen.`
			};
		} catch (err) {
			const { status, message } = handleApiError(err, 'Gutschein konnte nicht eingelöst werden.');
			if (status === 409) {
				return fail(409, { voucherError: 'Dieser Gutscheincode wurde bereits eingelöst.' });
			}
			if (status === 400) {
				return fail(400, {
					voucherError: 'Ungültiger Code. Verfügbare Codes: FIVEBUCKS, TWOFORONE, LAZY10, PRO50'
				});
			}
			return fail(status >= 400 && status < 600 ? status : 502, { voucherError: message });
		}
	}
};
