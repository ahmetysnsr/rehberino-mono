using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using Rehberio.Application.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Reservations.Queries.GetReservationsByTour
{
    public class GetReservationsByTourQueryHandler : IRequestHandler<GetReservationsByTourQuery, PagedResult<ReservationDto>>
    {
        private readonly IReservationRepository _reservationRepository;
        private readonly ITourRepository _tourRepository;

        public GetReservationsByTourQueryHandler(IReservationRepository reservationRepository, ITourRepository tourRepository)
        {
            _reservationRepository = reservationRepository;
            _tourRepository = tourRepository;
        }

        public async Task<PagedResult<ReservationDto>> Handle(GetReservationsByTourQuery request, CancellationToken cancellationToken)
        {
            var tour = await _tourRepository.GetById(request.TourId);
            if (tour == null)
            {
                throw new Exception("Tour not found");
            }

            if (tour.MainOrganizerId != request.OrganizerId)
            {
                throw new UnauthorizedAccessException("Bu turun rezervasyon bilgilerini görüntüleme yetkiniz yok.");
            }

            var result = await _reservationRepository.GetPagedReservationsByTourAsync(tour, request.PageNumber, request.PageSize);
            var mappedItems = result.Items.Select(r => r.ToDto()).ToList();
            return new PagedResult<ReservationDto>(mappedItems, result.TotalCount, result.PageNumber, result.PageSize);
        }
    }
}
