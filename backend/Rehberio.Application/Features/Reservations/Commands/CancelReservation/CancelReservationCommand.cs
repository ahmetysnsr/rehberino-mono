using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Reservations.Commands.CancelReservation
{
    public record CancelReservationCommand(Guid ReservationId) : IRequest<bool>
    {
        public Guid? UserId;
    }
}
