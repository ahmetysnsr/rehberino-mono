using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Organizers.Queries.GetOrganizerByTour
{
    public class GetOrganizerByTourQueryHandler : IRequestHandler<GetOrganizerByTourQuery, OrganizerDto?>
    {
        private readonly IOrganizerRepository _organizerRepository;
        private readonly ITourRepository _tourRepository;

        public GetOrganizerByTourQueryHandler(IOrganizerRepository organizerRepository, ITourRepository tourRepository)
        {
            _organizerRepository = organizerRepository;
            _tourRepository = tourRepository;
        }

        public async Task<OrganizerDto?> Handle(GetOrganizerByTourQuery request, CancellationToken cancellationToken)
        {
            var tour = await _tourRepository.GetById(request.TourId);
            if (tour == null)
                throw new Exception("Tour not found");

            var organizer = await _organizerRepository.GetOrganizerByTour(tour);
            return organizer?.ToDto();
        }
    }
}
