export interface User {
    id: string;
    name: string;
    email: string;
    phoneNumber?: string;
    role: string;
}

export interface Customer extends User {
    role: 'Customer';
}

export interface Organizer extends User {
    companyName?: string;
    description?: string;
    logoUrl?: string;
    languages?: string[];
    yearsOfExperience?: number;
    isVerified?: boolean;
    averageRating?: number;
    role: 'TourCompany' | 'TourGuide';
}
