using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Comments.Queries.GetCommentsByTour
{
    public class GetCommentsByTourQueryHandler : IRequestHandler<GetCommentsByTourQuery, CommentsByTourResponse>
    {
        private readonly ICommentRepository _commentRepository;

        public GetCommentsByTourQueryHandler(ICommentRepository commentRepository)
        {
            _commentRepository = commentRepository;
        }

        public async Task<CommentsByTourResponse> Handle(GetCommentsByTourQuery request, CancellationToken cancellationToken)
        {
            var comments = await _commentRepository.GetCommentsByTourIdAsync(request.TourId);
            var avgRating = await _commentRepository.GetAverageRatingForTour(request.TourId);

            var commentDtos = comments.Select(c => new CommentDto
            {
                Id = c.Id,
                Content = c.Content,
                StarRating = c.StarRating,
                UserName = c.UserEntity?.Name ?? "Anonim",
                CreatedAt = c.CreatedDate
            }).ToList();

            return new CommentsByTourResponse
            {
                AverageRating = avgRating == -1 ? 0 : avgRating,
                TotalCount = commentDtos.Count,
                Comments = commentDtos
            };
        }
    }
}
