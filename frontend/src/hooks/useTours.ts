import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import type { Tour } from '../types/tour';

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
}

export interface HomeSection {
    title: string;
    actionLabel: string;
    tours: Tour[];
}

export interface TourFilterParams {
    text?: string;
    category?: number;
    location?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number | string;
    mainOrganizerId?: string;
    pageNumber?: number;
    pageSize?: number;
}

export interface CommentsInfo {
    averageRating: number;
    totalCount: number;
    comments: any[];
}

// 1. Ana Sayfa Önerileri
export function useHomeRecommendations() {
    return useQuery<HomeSection[]>({
        queryKey: ['homeRecommendations'],
        queryFn: async () => {
            const response = await api.get('/tours/recommendations');
            return response.data;
        }
    });
}

// 2. Filtreleme ve Arama
export function useToursFilter(params: TourFilterParams, enabled: boolean = true) {
    return useQuery<PagedResult<Tour>>({
        queryKey: ['toursFilter', params],
        queryFn: async () => {
            const response = await api.get('/tours/filter', { 
                params: {
                    ...params,
                    pageNumber: params.pageNumber || 1,
                    pageSize: params.pageSize || 12
                } 
            });
            return response.data;
        },
        enabled,
    });
}

// 3. Tekil Tur Detayı
export function useTourDetail(id: string | undefined) {
    return useQuery<Tour>({
        queryKey: ['tour', id],
        queryFn: async () => {
            const response = await api.get(`/tours/${id}`);
            return response.data;
        },
        enabled: !!id
    });
}

// 4. Tur Yorumları
export function useTourComments(id: string | undefined) {
    return useQuery<CommentsInfo>({
        queryKey: ['comments', id],
        queryFn: async () => {
            const response = await api.get(`/comments/by-tour/${id}`);
            return response.data;
        },
        enabled: !!id
    });
}

// 5. Rehber Profili
export function useGuideProfile(id: string | undefined) {
    return useQuery<any>({
        queryKey: ['guideProfile', id],
        queryFn: async () => {
            const response = await api.get(`/organizers/${id}`);
            return response.data;
        },
        enabled: !!id
    });
}

// 6. Kullanıcının Rezervasyonları
export function useMyReservations(enabled: boolean = true) {
    return useQuery<any[]>({
        queryKey: ['myReservations'],
        queryFn: async () => {
            const response = await api.get('/reservations/my-reservations');
            return response.data.items || [];
        },
        enabled
    });
}

// 7. Tüm Rehberler
export function useAllGuides() {
    return useQuery<any[]>({
        queryKey: ['allGuides'],
        queryFn: async () => {
            const response = await api.get('/organizers');
            return response.data;
        }
    });
}
