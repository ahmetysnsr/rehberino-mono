using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using Rehberio.Application.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Reservations.Queries.GetReservationsByCustomer
{
    public class GetReservationsByCustomerQueryHandler : IRequestHandler<GetReservationsByCustomerQuery, PagedResult<ReservationDto>>
    {
        private readonly IReservationRepository _reservationRepository;

        public GetReservationsByCustomerQueryHandler(IReservationRepository reservationRepository)
        {
            _reservationRepository = reservationRepository;
        }

        public async Task<PagedResult<ReservationDto>> Handle(GetReservationsByCustomerQuery request, CancellationToken cancellationToken)
        {
            var result = await _reservationRepository.GetPagedReservationsByCustomerAsync(request.CustomerId, request.PageNumber, request.PageSize);
            var mappedItems = result.Items.Select(r => r.ToDto()).ToList();
            return new PagedResult<ReservationDto>(mappedItems, result.TotalCount, result.PageNumber, result.PageSize);
        }
    }
}
