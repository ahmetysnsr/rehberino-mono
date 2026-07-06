using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Repositories
{
    public interface ICommentRepository : IGenericRepository<Comment>
    {
        public Task<IEnumerable<Comment>> GetCommentsByTourIdAsync(Guid tourId);
        public Task<IEnumerable<Comment>> GetCommentsByCustomerIdAsync(Guid userId);
        public Task<IEnumerable<Comment>> GetCommentsByOrganizerIdAsync(Guid organizerId);
        public Task<double> GetAverageRatingForTour(Guid tourId);
    }
}
