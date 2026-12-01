import axios from "axios";
import { error, fail } from '@sveltejs/kit';
import { API_BASE_URL } from '$app/env/private';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export async function load({ locals, url }) {
    requireAuth(locals);
    const pageNumber = Math.max(1, Number(url.searchParams.get('pageNumber') ?? 1) || 1);
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? 10) || 10);
    const state = url.searchParams.get('state') || '';
    const min = url.searchParams.get('min') || '';
    const params = {
        pageNumber,
        pageSize,
        ...(state ? { state } : {}),
        ...(min !== '' && !Number.isNaN(Number(min)) ? { min: Number(min) } : {})
    };
    const unsupported = ['q', 'category', 'folderPath'].filter((k) => url.searchParams.get(k));
    try {
        const res = await apiClient(locals).get('/api/documents', { params });
        return {
            documents: res.data.content ?? [],
            currentPage: pageNumber,
            pageSize,
            nrOfPages: res.data.totalPages ?? res.data.page?.totalPages ?? 0,
            totalElements: res.data.totalElements ?? res.data.page?.totalElements ?? 0,
            filters: { state, min },
            unsupported
        };
    } catch (err) {
        const { message } = handleApiError(err, 'Dokumente konnten nicht geladen werden.');
        return {
            documents: [],
            currentPage: 1,
            pageSize,
            nrOfPages: 0,
            totalElements: 0,
            filters: { state, min },
            unsupported,
            loadError: message
        };
    }
}

export const actions = {
    assignToMe: async ({ request, locals }) => {
        const jwt_token = locals.jwt_token;
        if (!jwt_token) {
            throw error(401, 'Authentication required');
        }

        const data = await request.formData();
        const documentId = data.get('documentId');

        try {
            await axios({
                method: "put",
                url: `${API_BASE_URL}/api/service/me/assigndocument?documentId=${documentId}`,
                headers: { Authorization: "Bearer " + jwt_token },
            });
        } catch (err) {
            console.log('Error assigning document:', err);
        }
    },

    completeMyDocument: async ({ request, locals }) => {
        const jwt_token = locals.jwt_token;
        if (!jwt_token) {
            throw error(401, 'Authentication required');
        }

        const data = await request.formData();
        const documentId = data.get('documentId');

        try {
            await axios({
                method: "put",
                url: `${API_BASE_URL}/api/service/me/completedocument?documentId=${documentId}`,
                headers: { Authorization: "Bearer " + jwt_token },
            });
        } catch (err) {
            console.log('Error completing document:', err);
        }
    }
};