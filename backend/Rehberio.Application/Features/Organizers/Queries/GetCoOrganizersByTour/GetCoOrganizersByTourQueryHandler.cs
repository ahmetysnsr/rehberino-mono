using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Organizers.Queries.GetCoOrganizersByTour
{
    public class GetCoOrganizersByTourQueryHandler : IRequestHandler<GetCoOrganizersByTourQuery, IEnumerable<OrganizerDto>>
    {
        private readonly IOrganizerRepository _organizerRepository;
        private readonly ITourRepository _tourRepository;

        public GetCoOrganizersByTourQueryHandler(IOrganizerRepository organizerRepository, ITourRepository tourRepository)
        {
            _organizerRepository = organizerRepository;
            _tourRepository = tourRepository;
        }

        public async Task<IEnumerable<OrganizerDto>> Handle(GetCoOrganizersByTourQuery request, CancellationToken cancellationToken)
        {
            var tour = await _tourRepository.GetById(request.TourId);
            if (tour == null)
                throw new Exception("Tour not found");

            var organizers = await _organizerRepository.GetCoOrganizersByTour(tour);
            return organizers.Select(o => o.ToDto()).ToList();
        }
    }
}
