using MediatR;
using Rehberio.Application.DTOs;
using System;

namespace Rehberio.Application.Features.Organizers.Queries.GetOrganizerByTour
{
    public record GetOrganizerByTourQuery(Guid TourId) : IRequest<OrganizerDto?>;
}
