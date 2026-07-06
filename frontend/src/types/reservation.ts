import { Tour } from './tour';

export interface Reservation {
    id: string;
    customerId: string;
    tourId: string;
    numberOfParticipants: number;
    totalPrice: number;
    status: number; // 0: Pending, 1: Confirmed, 2: Cancelled
    createdAt: string;
    customer?: {
        name: string;
        email: string;
    };
    tour?: Tour;
    tourTitle?: string; // used in UI maps
}
