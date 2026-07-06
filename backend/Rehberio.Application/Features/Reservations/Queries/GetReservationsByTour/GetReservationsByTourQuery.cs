using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Models;
using System;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Reservations.Queries.GetReservationsByTour
{
    public record GetReservationsByTourQuery(Guid TourId, Guid OrganizerId, int PageNumber = 1, int PageSize = 10) : IRequest<PagedResult<ReservationDto>>;
}
