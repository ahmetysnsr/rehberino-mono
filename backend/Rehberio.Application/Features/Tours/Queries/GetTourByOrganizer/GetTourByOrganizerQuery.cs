using MediatR;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Tours.Queries.GetTourByOrganizer
{
    public record GetTourByOrganizerQuery(Guid id) : IRequest<IEnumerable<TourDto>>;
}
