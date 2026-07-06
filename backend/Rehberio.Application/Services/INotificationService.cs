using Rehberio.Application.DTOs;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Rehberio.Application.Services
{
    public interface INotificationService
    {
        Task SendNotificationAsync(Notification notification);
        Task SendNotificationToUserAsync(Guid userId);
        Task<List<NotificationDto>> GetUserNotificationsAsync(Guid userId);
        Task<List<NotificationDto>> GetUserNotificationsAsync(User user);
        Task<List<NotificationDto>> GetUserUnreadNotificationsAsync(Guid userId);
        Task<List<NotificationDto>> GetUserUnreadNotificationsAsync(User user);
        Task MarkNotificationAsReadAsync(Guid notificationId);
        Task MarkAllNotificationsAsReadAsync(Guid userId);
    }
}
