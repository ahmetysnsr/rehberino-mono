using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Tours.Queries.GetTourByOrganizer
{
    public class GetTourByOrganizerQueryHandler : IRequestHandler<GetTourByOrganizerQuery, IEnumerable<TourDto>>
    {
        private readonly ITourRepository _tourRepository;
        private readonly IOrganizerRepository _organizerRepository;

        public GetTourByOrganizerQueryHandler(ITourRepository tourRepository, IOrganizerRepository organizerRepository)
        {
            _tourRepository = tourRepository;
            _organizerRepository = organizerRepository;
        }
        public async Task<IEnumerable<TourDto>> Handle(GetTourByOrganizerQuery request, CancellationToken cancellationToken)
        {
            var tours = await _tourRepository.GetToursByOrganizerAsync(request.id);
            return tours.Select(t => t.ToDto()).ToList();
        }
    }
}
