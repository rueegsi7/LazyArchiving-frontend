import axios from "axios";
import { error } from '@sveltejs/kit';
import { API_BASE_URL } from '$app/env/private';
import { requireAuth, apiClient, handleApiError } from '#lib/server/api.js';

export async function load({ locals, url }) {
    requireAuth(locals);
    const pageNumber = Math.max(1, Number(url.searchParams.get('pageNumber') ?? 1) || 1);
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? 10) || 10);
    const q = url.searchParams.get('q')?.trim() || '';
    const category = url.searchParams.get('category')?.trim() || '';
    const folderPath = url.searchParams.get('folderPath')?.trim() || '';
    const state = url.searchParams.get('state') || '';
    const min = url.searchParams.get('min') || '';
    const sort = url.searchParams.get('sort') || 'newest';
    const params = {
        pageNumber,
        pageSize,
        sort,
        ...(q ? { q } : {}),
        ...(category ? { category } : {}),
        ...(folderPath ? { folderPath } : {}),
        ...(state ? { state } : {}),
        ...(min !== '' && !Number.isNaN(Number(min)) ? { min: Number(min) } : {})
    };
    try {
        const [res, countsRes] = await Promise.all([
            apiClient(locals).get('/api/documents', { params }),
            apiClient(locals).get('/api/documents/category-counts').catch(() => ({ data: {} }))
        ]);
        return {
            documents: res.data.content ?? [],
            currentPage: pageNumber,
            pageSize,
            nrOfPages: res.data.totalPages ?? res.data.page?.totalPages ?? 0,
            totalElements: res.data.totalElements ?? res.data.page?.totalElements ?? 0,
            categoryCounts: countsRes.data ?? {},
            filters: { q, category, folderPath, state, min, sort }
        };
    } catch (err) {
        const { message } = handleApiError(err, 'Dokumente konnten nicht geladen werden.');
        return {
            documents: [],
            currentPage: 1,
            pageSize,
            nrOfPages: 0,
            totalElements: 0,
            categoryCounts: {},
            filters: { q, category, folderPath, state, min, sort },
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