using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.DTOs;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Tours.Queries.GetTourById
{
    public class GetTourByIdQueryHandler : IRequestHandler<GetTourByIdQuery, TourDto?>
    {
        private readonly ITourRepository _tourRepository;

        public GetTourByIdQueryHandler(ITourRepository tourRepository)
        {
            _tourRepository = tourRepository;
        }

        public async Task<TourDto?> Handle(GetTourByIdQuery request, CancellationToken cancellationToken)
        {
            var tour = await _tourRepository.GetTourByIdWithDetailsAsync(request.Id);
            return tour?.ToDto();
        }
    }
}
