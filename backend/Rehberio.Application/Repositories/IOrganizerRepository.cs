using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Repositories
{
    public interface IOrganizerRepository : IGenericRepository<Organizer>
    {
        Task<Organizer> GetOrganizerByTour(Tour tour);
        Task<IEnumerable<Organizer>> GetCoOrganizersByTour(Tour tour);

    }
}
