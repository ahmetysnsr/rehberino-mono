using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Reservations.Commands.CancelReservation
{
    public class CancelReservationCommandHandler : IRequestHandler<CancelReservationCommand, bool>
    {
        private readonly IReservationRepository _reservationRepository;
        private readonly ITourRepository _tourRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly INotificationRepository _notificationRepository;
        private readonly INotificationService _notificationService;

        public CancelReservationCommandHandler(IReservationRepository reservationRepository,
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

        public async Task<bool> Handle(CancelReservationCommand request, CancellationToken cancellationToken)
        {
            var reservation = await _reservationRepository.GetById(request.ReservationId);
            if (reservation == null) throw new Exception("Rezervasyon bulunamadı.");

            var tour = await _tourRepository.GetById(reservation.TourId);

            // GÜVENLİK: Sadece rezervasyonun sahibi(Müşteri) veya turun sahibi(Organizatör) iptal edebilir
            if (reservation.CustomerId != request.UserId && tour!.MainOrganizerId != request.UserId)
                throw new UnauthorizedAccessException("Bu rezervasyonu iptal etme yetkiniz yok.");

            // Zaten iptal edilmişse işlem yapma
            if (reservation.Status == Domain.Entities.ReservationStatus.Cancelled)
                return true;

            Guid recipientId = (reservation.CustomerId == request.UserId)
                ? tour!.MainOrganizerId
                : reservation.CustomerId;

            string message = (reservation.CustomerId == request.UserId)
                ? $"'{tour!.Title}' turuna yapılan bir rezervasyon müşteri tarafından iptal edildi."
                : $"'{tour!.Title}' turuna yaptığınız rezervasyon iptal edildi.";

            var notification = new Notification(
                message,
                NotificationType.RejectedReservation,
                recipientId);

            await _notificationRepository.AddAsync(notification);

            reservation.Cancel();
            tour!.RemoveReservation(reservation.NumberOfParticipants); // Kapasiteyi geri iade et

            try
            {
                await _unitOfWork.SaveChangesAsync();
                
                // SignalR ile canlı bildirim gönder
                await _notificationService.SendNotificationAsync(notification);
            }
            catch (Rehberio.Application.Exceptions.ConcurrencyConflictException)
            {
                throw new Exception("İptal işlemi sırasında bir çakışma oluştu. Lütfen tekrar deneyiniz.");
            }
            return true;
        }
    }
}
