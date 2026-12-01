import axios from 'axios';
import { redirect } from '@sveltejs/kit';
import { API_BASE_URL } from '$app/env/private';

export function requireAuth(locals) {
	if (!locals.isAuthenticated || !locals.jwt_token) {
		redirect(303, '/login');
	}
}

export function apiClient(locals, config = {}) {
	return axios.create({
		baseURL: API_BASE_URL,
		headers: { Authorization: 'Bearer ' + locals.jwt_token },
		timeout: 15000,
		...config
	});
}

export function handleApiError(err, fallbackMessage) {
	const status = err?.response?.status;
	if (status === 401) {
		redirect(303, '/login');
	}
	const backendMsg = err?.response?.data?.error;
	return { status: status ?? 502, message: backendMsg || fallbackMessage };
}
