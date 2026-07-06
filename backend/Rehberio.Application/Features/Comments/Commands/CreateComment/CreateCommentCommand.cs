using MediatR;
using System;

namespace Rehberio.Application.Features.Comments.Commands.CreateComment
{
    public record CreateCommentCommand(
        Guid TourId,
        string Content,
        int StarRating) : IRequest<Guid>
    {
        public Guid UserId { get; set; }
    }
}
