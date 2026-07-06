export interface Comment {
    id: string;
    content: string;
    starRating: number;
    userName: string;
    createdAt: string;
}

export interface CommentsResponse {
    averageRating: number;
    totalCount: number;
    comments: Comment[];
}
