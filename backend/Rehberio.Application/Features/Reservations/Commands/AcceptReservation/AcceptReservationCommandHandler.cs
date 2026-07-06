using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Reservations.Commands.AcceptReservation
{
    public class AcceptReservationCommandHandler : IRequestHandler<AcceptReservationCommand, bool>
    {
        private readonly IReservationRepository _reservationRepository;
        private readonly ITourRepository _tourRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly INotificationRepository _notificationRepository;
        private readonly INotificationService _notificationService;

        public AcceptReservationCommandHandler(IReservationRepository reservationRepository,
            ITourRepository tourRepository, IUnitOfWork unitOfWork,
            INotificationRepository notificationRepository,
            INotificationService notificationService)
        {
            _reservationRepository = reservationRepository;
            _tourRepository = tourRepository;
            _unitOfWork = unitOfWork;
            _notificationRepository = notificationRepository;
            _notificationService = notificationService;
        }
        public async Task<bool> Handle(AcceptReservationCommand request, CancellationToken cancellationToken)
        {
            var reservation = await _reservationRepository.GetById(request.ReservationId);
            if (reservation == null) throw new Exception("Rezervasyon bulunamadı.");

            var tour = await _tourRepository.GetById(reservation.TourId);

            // GÜVENLİK: Sadece turun sahibi onaylayabilir
            if (tour!.MainOrganizerId != request.OrganizerId)
                throw new UnauthorizedAccessException("Bu rezervasyonu onaylama yetkiniz yok.");

            var notification = new Notification(
                $"'{tour.Title}' turuna yaptığınız rezervasyon onaylandı.",
                NotificationType.ApprovedReservation,
                reservation.CustomerId);

            await _notificationRepository.AddAsync(notification);

            reservation.Confirm();
            await _unitOfWork.SaveChangesAsync();

            // SignalR ile canlı bildirim gönder
            await _notificationService.SendNotificationAsync(notification);

            return true;
        }
    }
}
