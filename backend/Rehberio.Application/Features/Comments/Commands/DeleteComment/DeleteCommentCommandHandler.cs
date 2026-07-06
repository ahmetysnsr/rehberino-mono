using MediatR;
using Rehberio.Application.Repositories;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Comments.Commands.DeleteComment
{
    public class DeleteCommentCommandHandler : IRequestHandler<DeleteCommentCommand, bool>
    {
        private readonly ICommentRepository _commentRepository;
        private readonly ITourRepository _tourRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteCommentCommandHandler(ICommentRepository commentRepository, ITourRepository tourRepository, IUnitOfWork unitOfWork)
        {
            _commentRepository = commentRepository;
            _tourRepository = tourRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(DeleteCommentCommand request, CancellationToken cancellationToken)
        {
            var comment = await _commentRepository.GetById(request.CommentId);
            if (comment == null)
                throw new Exception("Yorum bulunamadı.");

            // Güvenlik: Sadece yorumun sahibi silebilir
            if (comment.UserId != request.UserId)
                throw new UnauthorizedAccessException("Bu yorumu silme yetkiniz yok.");

            comment.SoftDelete();

            var tour = await _tourRepository.GetById(comment.TourId);
            if (tour != null)
            {
                tour.RemoveComment(comment.StarRating);
            }

            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
