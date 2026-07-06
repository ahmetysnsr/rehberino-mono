using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Reservations.Commands.AcceptReservation
{
    public record AcceptReservationCommand(Guid ReservationId) : IRequest<bool>
    {
        public Guid OrganizerId;
    }
}
