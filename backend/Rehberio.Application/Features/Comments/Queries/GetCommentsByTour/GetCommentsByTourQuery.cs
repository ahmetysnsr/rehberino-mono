using MediatR;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Comments.Queries.GetCommentsByTour
{
    public record GetCommentsByTourQuery(Guid TourId) : IRequest<CommentsByTourResponse>;

    public class CommentsByTourResponse
    {
        public double AverageRating { get; set; }
        public int TotalCount { get; set; }
        public List<CommentDto> Comments { get; set; } = new();
    }
}
