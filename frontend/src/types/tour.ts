export interface Tour {
    id: string;
    title: string;
    description: string;
    location: string;
    meetingPoint?: string;
    price: number;
    discountedPrice?: number;
    currency: string;
    capacity: number;
    bookedCount: number;
    startDate: string;
    endDate?: string;
    duration?: string;
    language?: string;
    minAge?: number;
    category?: number | string;
    isActive: boolean;
    isDeleted: boolean;
    isInstantBooking: boolean;
    isFeatured: boolean;
    viewCount: number;
    mainOrganizerId: string;
    mainOrganizer?: {
        id: string;
        name: string;
        profilePictureUrl?: string;
        bio?: string;
        companyName?: string;
    };
    imageURLs?: string[];
    videoURLs?: string[];
    averageRating?: number;
    totalReviews?: number;
}

export interface TourRecommendationSection {
    title: string;
    actionLabel: string;
    tours: {
        id: string;
        title: string;
        location: string;
        price: number;
        image: string;
        rating: number;
        mainOrganizer?: {
            id: string;
            name: string;
        };
    }[];
}
