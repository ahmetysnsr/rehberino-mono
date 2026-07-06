using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Tours.Commands.DeleteTour
{
    public class DeleteTourCommandHandler : IRequestHandler<DeleteTourCommand, bool>
    {
        private readonly ITourRepository _tourRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly INotificationRepository _notificationRepository;
        private readonly IReservationRepository _reservationRepository;
        private readonly INotificationService _notificationService;

        public DeleteTourCommandHandler(ITourRepository tourRepository,
            IUnitOfWork unitOfWork, INotificationRepository notificationRepository,
            IReservationRepository reservationRepository,
            INotificationService notificationService)
        {
            _tourRepository = tourRepository;
            _unitOfWork = unitOfWork;
            _notificationRepository = notificationRepository;
            _reservationRepository = reservationRepository;
            _notificationService = notificationService;
        }

        public async Task<bool> Handle(DeleteTourCommand request, CancellationToken cancellationToken)
        {
            var tour = await _tourRepository.GetById(request.Id);
            if (tour == null)
                throw new Exception("Tur bulunamadı.");
            else if (tour.MainOrganizerId != request.OrganizerId)
                throw new UnauthorizedAccessException("Bu turu silme yetkiniz yok.");

            var reservations = await _reservationRepository.GetReservationsByTourAsync(tour);

            tour.SoftDelete();
            _tourRepository.Update(tour);

            var notifications = new List<Notification>();
            foreach(var reservation in reservations)
            {
                var notification = new Notification(
                    $"Katılacağınız '{tour.Title}' turu rehber/organizatör tarafından iptal edildi.",
                    NotificationType.Error,
                    reservation.CustomerId
                );
                notifications.Add(notification);
                await _notificationRepository.AddAsync(notification);
            }

            await _unitOfWork.SaveChangesAsync();

            // Her bir etkilenen müşteriye canlı bildirim gönder
            foreach (var notification in notifications)
            {
                await _notificationService.SendNotificationAsync(notification);
            }

            return true;
        }
    }
}
