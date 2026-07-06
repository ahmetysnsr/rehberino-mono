using Microsoft.EntityFrameworkCore;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Infrastructure.Repository
{
    public class CommentRepository : GenericRepository<Comment>, ICommentRepository
    {
        public CommentRepository(RehberioDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Comment>> GetCommentsByTourIdAsync(Guid tourId)
        {
            return await _context.Comments
                .Include(c => c.UserEntity)
                .Where(c => c.TourId == tourId).ToListAsync();
        }

        public async Task<IEnumerable<Comment>> GetCommentsByCustomerIdAsync(Guid userId)
        {
            return await _context.Comments
                .Where(c => c.UserId == userId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Comment>> GetCommentsByOrganizerIdAsync(Guid organizerId)
        {
            return await _context.Comments
                .Where(c => c.TourEntity.MainOrganizerId == organizerId)
                .ToListAsync();
        }

        public async Task<double> GetAverageRatingForTour(Guid tourId)
        {
            var hasComments = await _context.Comments.AnyAsync(c => c.TourId == tourId);

            if (!hasComments)
                return -1;

            // Verileri RAM'e çekmez, arka planda "SELECT AVG(StarRating)..." çalıştırır.
            return await _context.Comments
                .Where(c => c.TourId == tourId)
                .AverageAsync(c => c.StarRating);
        }
    }
}
