using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Reservations.Commands.CreateReservation
{
    public class CreateReservationCommandHandler : IRequestHandler<CreateReservationCommand, Guid>
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly ITourRepository _tourRepository;
        private readonly IReservationRepository _reservationRepository;
        private readonly IUnitOfWork _unitOfWork;

        public CreateReservationCommandHandler(ICustomerRepository customerRepository, ITourRepository tourRepository, IReservationRepository reservationRepository, IUnitOfWork unitOfWork)
        {
            _customerRepository = customerRepository;
            _tourRepository = tourRepository;
            _reservationRepository = reservationRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<Guid> Handle(CreateReservationCommand request, CancellationToken cancellationToken)
        {
            var customer = await _customerRepository.GetById(request.CustomerId);
            if (customer == null)
                throw new Exception("Customer not found");

            var tour = await _tourRepository.GetById(request.TourId);
            if (tour == null)
                throw new Exception("Tour not found");

            if (await _reservationRepository.HasActiveReservationAsync(request.CustomerId, request.TourId))
                throw new Exception("Bu tur için zaten aktif bir rezervasyonunuz bulunuyor.");

            tour.AddReservation(request.NumberOfParticipants);

            var reservation = Reservation.CreateReservation(customer, tour, request.NumberOfParticipants);
            await _reservationRepository.AddAsync(reservation);

            try
            {
                await _unitOfWork.SaveChangesAsync();
            }
            catch (Rehberio.Application.Exceptions.ConcurrencyConflictException)
            {
                throw new Exception("Rezervasyon sırasında kontenjan güncelleme çakışması oluştu. Lütfen tekrar deneyiniz.");
            }

            return reservation.Id;
        }
    }
}
