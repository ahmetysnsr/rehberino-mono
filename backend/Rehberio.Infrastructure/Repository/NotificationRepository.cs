using Microsoft.EntityFrameworkCore;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Rehberio.Infrastructure.Repository
{
    public class NotificationRepository : GenericRepository<Notification>, INotificationRepository
    {
        public NotificationRepository(RehberioDbContext context) : base(context)
        {
        }

        public async Task<List<Notification>> GetUserAllNotificationsAsync(Guid userId)
        {
            return await _dbSet
                .Where(n => n.ToId == userId)
                .OrderByDescending(n => n.CreatedDate)
                .ToListAsync();
        }

        public async Task<List<Notification>> GetUserUnreadNotificationsAsync(Guid userId)
        {
            return await _dbSet
                .Where(n => n.ToId == userId && !n.IsRead)
                .OrderByDescending(n => n.CreatedDate)
                .ToListAsync();
        }
    }
}
