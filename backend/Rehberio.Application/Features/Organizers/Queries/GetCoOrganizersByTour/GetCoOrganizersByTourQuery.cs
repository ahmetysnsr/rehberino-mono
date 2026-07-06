using MediatR;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Organizers.Queries.GetCoOrganizersByTour
{
    public record GetCoOrganizersByTourQuery(Guid TourId) : IRequest<IEnumerable<OrganizerDto>>;
}
