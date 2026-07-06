using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Comments.Commands.CreateComment
{
    public class CreateCommentCommandHandler : IRequestHandler<CreateCommentCommand, Guid>
    {
        private readonly ICommentRepository _commentRepository;
        private readonly ITourRepository _tourRepository;
        private readonly IUserRepository _userRepository;
        private readonly IReservationRepository _reservationRepository;
        private readonly IUnitOfWork _unitOfWork;

        public CreateCommentCommandHandler(
            ICommentRepository commentRepository,
            ITourRepository tourRepository,
            IUserRepository userRepository,
            IReservationRepository reservationRepository,
            IUnitOfWork unitOfWork)
        {
            _commentRepository = commentRepository;
            _tourRepository = tourRepository;
            _userRepository = userRepository;
            _reservationRepository = reservationRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<Guid> Handle(CreateCommentCommand request, CancellationToken cancellationToken)
        {
            var tour = await _tourRepository.GetById(request.TourId);
            if (tour == null)
                throw new Exception("Tur bulunamadı.");

            var user = await _userRepository.GetById(request.UserId);
            if (user == null)
                throw new Exception("Kullanıcı bulunamadı.");

            // Tura katılım şartı ve turun gerçekleşmiş olma kontrolü
            var reservations = await _reservationRepository.GetReservationsByCustomerAsync(request.UserId);
            var hasConfirmedReservation = System.Linq.Enumerable.Any(reservations, r => 
                r.TourId == request.TourId && 
                r.Status == ReservationStatus.Confirmed);

            if (!hasConfirmedReservation)
                throw new Exception("Bu tura yorum yapabilmek için onaylanmış bir rezervasyonunuzun olması gerekmektedir.");

            if (tour.StartDate > DateTime.UtcNow)
                throw new Exception("Henüz gerçekleşmemiş bir tur için değerlendirme yapamazsınız.");

            var comment = Comment.Create(request.Content, request.StarRating, user, tour);
            tour.AddComment(request.StarRating);

            await _commentRepository.AddAsync(comment);
            await _unitOfWork.SaveChangesAsync();

            return comment.Id;
        }
    }
}
