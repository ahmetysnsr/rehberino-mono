using MediatR;
using System;

namespace Rehberio.Application.Features.Comments.Commands.DeleteComment
{
    public record DeleteCommentCommand(Guid CommentId) : IRequest<bool>
    {
        public Guid UserId { get; set; }
    }
}
