import axios from "axios";
import { error, fail, redirect } from '@sveltejs/kit';
import { API_BASE_URL } from '$app/env/private';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export const actions = {
    upload: async ({ request, locals }) => {
        requireAuth(locals);
        const form = await request.formData();
        const file = form.get('file');
        if (!(file instanceof File) || file.size === 0) {
            return fail(400, { uploadError: 'Bitte wähle eine Datei aus.' });
        }
        const body = new FormData();
        body.append('file', file, file.name);
        let created;
        try {
            const res = await apiClient(locals, { timeout: 120000 }).post('/api/documents/upload', body);
            created = res.data;
        } catch (err) {
            const { status, message } = handleApiError(err, 'Upload fehlgeschlagen. Bitte versuche es erneut.');
            const friendly = status === 413 || (status === 500 && /size|too large|Maximum upload/i.test(message))
                ? 'Die Datei ist zu gross (maximal 10 MB).'
                : message;
            return fail(status >= 400 && status < 600 ? status : 502, { uploadError: friendly });
        }
        redirect(303, `/documents/${created.id}`);
    },

    createDocument: async ({ request, locals }) => {
        const jwt_token = locals.jwt_token;

        if (!jwt_token) {
            throw error(401, 'Authentication required');
        }

        const data = await request.formData();
        const document = {
            originalFilename: data.get('originalFilename'),
            state: data.get('state'),
            generatedTitle: data.get('generatedTitle') || null,
            extractedText: data.get('extractedText') || null
        };

        try {
            await axios({
                method: "post",
                url: `${API_BASE_URL}/api/documents`,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + jwt_token
                },
                data: document,
            });
        } catch (axiosError) {
            console.log('Error creating document:', axiosError);
            return fail(502, {
                error: 'Could not create document'
            });
        }

        throw redirect(303, '/documents');
    }
};