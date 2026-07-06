import { create } from 'zustand';

interface SearchState {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    isFilterOpen: boolean;
    setFilterOpen: (open: boolean) => void;
}

export const useSearchStore = create<SearchState>((set) => ({
    searchQuery: '',
    setSearchQuery: (query) => set({ searchQuery: query }),
    isFilterOpen: false,
    setFilterOpen: (open) => set({ isFilterOpen: open }),
}));
