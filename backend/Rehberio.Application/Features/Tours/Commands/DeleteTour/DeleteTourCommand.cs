using MediatR;
using System;

namespace Rehberio.Application.Features.Tours.Commands.DeleteTour
{
    public record DeleteTourCommand(Guid Id) : IRequest<bool>
    {
        public Guid OrganizerId { get; set; }
    }
}
