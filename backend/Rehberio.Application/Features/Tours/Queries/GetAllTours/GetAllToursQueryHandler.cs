using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.DTOs;
using Rehberio.Application.Models;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Tours.Queries.GetAllTours
{
    public class GetAllToursQueryHandler : IRequestHandler<GetAllToursQuery, PagedResult<TourDto>>
    {
        private readonly ITourRepository _tourRepository;

        public GetAllToursQueryHandler(ITourRepository tourRepository)
        {
            _tourRepository = tourRepository;
        }

        public async Task<PagedResult<TourDto>> Handle(GetAllToursQuery request, CancellationToken cancellationToken)
        {
            var pagedTours = await _tourRepository.GetPagedAsync(request.PageNumber, request.PageSize);
            var dtos = pagedTours.Items.Select(t => t.ToDto()).ToList();
            return new PagedResult<TourDto>(dtos, pagedTours.TotalCount, pagedTours.PageNumber, pagedTours.PageSize);
        }
    }
}
