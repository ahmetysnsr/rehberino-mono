using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Repositories
{
    public interface INotificationRepository : IGenericRepository<Notification>
    {
        public Task<List<Notification>> GetUserAllNotificationsAsync(Guid userId);
        public Task<List<Notification>> GetUserUnreadNotificationsAsync(Guid userId);

    }
}
