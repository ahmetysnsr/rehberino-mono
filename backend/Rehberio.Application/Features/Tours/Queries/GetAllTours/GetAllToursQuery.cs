using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Models;

namespace Rehberio.Application.Features.Tours.Queries.GetAllTours
{
    public record GetAllToursQuery(int PageNumber = 1, int PageSize = 10) : IRequest<PagedResult<TourDto>>;
}
