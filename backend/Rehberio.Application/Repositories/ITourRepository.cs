using Rehberio.Application.Features.Tours.Queries.GetToursByFilter;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Repositories
{
    public interface ITourRepository : IGenericRepository<Tour>
    {
        Task<IEnumerable<Tour>> GetToursByOrganizerAsync(Guid organizerId);
        Task<(List<Tour> Items, int TotalCount)> GetToursByFilterAsync(GetToursByFilterQuery filter, CancellationToken cancellationToken = default);
        Task<Tour?> GetTourByIdWithDetailsAsync(Guid id);

    }
}
