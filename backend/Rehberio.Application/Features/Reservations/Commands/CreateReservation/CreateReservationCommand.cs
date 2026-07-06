using MediatR;
using System;

namespace Rehberio.Application.Features.Reservations.Commands.CreateReservation
{
    public record CreateReservationCommand(Guid TourId, int NumberOfParticipants = 1) : IRequest<Guid>
    {
        public Guid CustomerId { get; set; }
    }
}
