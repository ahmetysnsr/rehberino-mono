using MediatR;
using Rehberio.Application.Models;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.CompilerServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Tours.Queries.GetToursByFilter
{
    public class GetToursByFilterQueryHandler : IRequestHandler<GetToursByFilterQuery, PagedResult<TourDto>>
    {
        private readonly ITourRepository _tourRepository;
        public GetToursByFilterQueryHandler(ITourRepository tourRepository)
        {
            _tourRepository = tourRepository;
        }
        public async Task<PagedResult<TourDto>> Handle(GetToursByFilterQuery request, CancellationToken cancellationToken)
        {
            var (items, totalCount) = await _tourRepository.GetToursByFilterAsync(request, cancellationToken);

            var dtos = items.Select(t => t.ToDto()).ToList();

            // Frontend'e gidecek sonucu paketle
            return new PagedResult<TourDto>(dtos, totalCount, request.PageNumber, request.PageSize);
        }
    }
}
