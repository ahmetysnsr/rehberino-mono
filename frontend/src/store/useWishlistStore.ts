import { create } from 'zustand';
import api from '../services/api';
import type { Tour } from '../types/tour';

interface WishlistState {
    wishlistIds: string[];
    wishlistTours: Tour[];
    loading: boolean;
    fetchWishlist: (userId: string | null, userRole: string | null) => Promise<void>;
    toggleWishlist: (tourId: string, userId: string | null, userRole: string | null) => Promise<void>;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
    wishlistIds: [],
    wishlistTours: [],
    loading: true,

    fetchWishlist: async (userId, userRole) => {
        set({ loading: true });
        if (userId && userRole === 'Customer') {
            try {
                const response = await api.get<Tour[]>('/wishlist');
                const tours = response.data;
                set({ 
                    wishlistTours: tours, 
                    wishlistIds: tours.map(tour => tour.id),
                    loading: false 
                });
            } catch (error) {
                console.error("Favoriler yüklenemedi", error);
                set({ loading: false });
            }
        } else {
            set({ wishlistIds: [], wishlistTours: [], loading: false });
        }
    },

    toggleWishlist: async (tourId, userId, userRole) => {
        if (!userId || userRole !== 'Customer') return;

        const { wishlistIds } = get();
        const isCurrentlyWishlisted = wishlistIds.includes(tourId);

        // Optimistic UI update
        if (isCurrentlyWishlisted) {
            set(state => ({
                wishlistIds: state.wishlistIds.filter(id => id !== tourId),
                wishlistTours: state.wishlistTours.filter(tour => tour.id !== tourId)
            }));
        } else {
            set(state => ({
                wishlistIds: [...state.wishlistIds, tourId]
            }));
        }

        try {
            await api.post(`/wishlist/toggle/${tourId}`);
            if (!isCurrentlyWishlisted) {
                // Eklendiyse güncel listeyi çek
                const response = await api.get<Tour[]>('/wishlist');
                set({ wishlistTours: response.data });
            }
        } catch (error) {
            console.error("Favori durumu değiştirilemedi", error);
            // Revert on error
            if (isCurrentlyWishlisted) {
                set(state => ({
                    wishlistIds: [...state.wishlistIds, tourId]
                }));
                const response = await api.get<Tour[]>('/wishlist');
                set({ wishlistTours: response.data });
            } else {
                set(state => ({
                    wishlistIds: state.wishlistIds.filter(id => id !== tourId)
                }));
            }
        }
    }
}));
