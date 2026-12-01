import { json } from '@sveltejs/kit';
import axios from 'axios';
import { API_BASE_URL } from '$app/env/private';

export async function POST({ request, locals }) {
	if (!locals.isAuthenticated || !locals.jwt_token) {
		return json({ reply: 'Authentication required.' }, { status: 401 });
	}

	let body;
	try {
		body = await request.json();
	} catch {
		return json({ reply: 'Invalid request body.' }, { status: 400 });
	}

	const message = typeof body?.message === 'string' ? body.message.trim() : '';
	const conversationId = typeof body?.conversationId === 'string' ? body.conversationId : '';

	if (!message) {
		return json({ reply: 'Message must not be empty.' }, { status: 400 });
	}

	try {
		const response = await axios({
			method: 'post',
			url: `${API_BASE_URL}/api/chat`,
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${locals.jwt_token}`
			},
			data: {
				message,
				conversationId
			},
			timeout: 30000
		});

		const reply = response.data?.reply ?? '';
		return json({ reply });
	} catch (err) {
		const axiosErr = axios.isAxiosError(err) ? err : null;
		const isTimeout =
			axiosErr?.code === 'ECONNABORTED' || axiosErr?.response?.status === 504;
		const status = axiosErr?.response?.status || (isTimeout ? 504 : 502);
		let reply = 'Chat service is currently unavailable. Please try again later.';

		if (status === 401) {
			reply = 'Your session has expired. Please log in again.';
		} else if (isTimeout) {
			reply = 'The chat request timed out. Please try again.';
		} else if (status >= 500) {
			reply = 'Something went wrong on the server. Please try again later.';
		} else if (axiosErr?.response?.data?.reply) {
			reply = axiosErr.response.data.reply;
		}

		return json({ reply }, { status });
	}
}
