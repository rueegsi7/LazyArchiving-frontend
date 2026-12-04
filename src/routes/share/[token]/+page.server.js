import axios from 'axios';
import { API_BASE_URL } from '$app/env/private';

export async function load({ params }) {
	try {
		const res = await axios.get(`${API_BASE_URL}/api/public/share/${encodeURIComponent(params.token)}`);
		return {
			share: res.data,
			expired: false
		};
	} catch (err) {
		const status = err?.response?.status;
		if (status === 404 || status === 410) {
			return {
				share: null,
				expired: true
			};
		}
		return {
			share: null,
			expired: true,
			loadError: 'Dokument konnte nicht geladen werden.'
		};
	}
}
