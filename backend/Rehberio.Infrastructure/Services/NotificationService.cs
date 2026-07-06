using Microsoft.AspNetCore.SignalR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Domain.Entities;
using Rehberio.Infrastructure.SignalR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Rehberio.Infrastructure.Services
{
    public class NotificationService : INotificationService
    {
        private readonly INotificationRepository _notificationRepository;
        private readonly IHubContext<NotificationHub, INotificationClient> _hubContext;
        private readonly IUnitOfWork _unitOfWork;

        public NotificationService(INotificationRepository notificationRepository,
            IHubContext<NotificationHub, INotificationClient> hubContext,
            IUnitOfWork unitOfWork)
        {
            _notificationRepository = notificationRepository;
            _hubContext = hubContext;
            _unitOfWork = unitOfWork;
        }

        public async Task SendNotificationAsync(Notification notification)
        {
            var dto = notification.ToDto();
            await _hubContext.Clients.User(notification.ToId.ToString()).ReceiveNotification(dto);
        }

        public async Task SendNotificationToUserAsync(Guid userId)
        {
            var notifications = await _notificationRepository.GetUserAllNotificationsAsync(userId);
            var dtos = notifications.Select(n => n.ToDto()).ToList();
            await _hubContext.Clients.User(userId.ToString()).ReceiveNotificationHistory(dtos);
        }

        public async Task<List<NotificationDto>> GetUserNotificationsAsync(Guid userId)
        {
            var notifications = await _notificationRepository.GetUserAllNotificationsAsync(userId);
            return notifications.Select(n => n.ToDto()).ToList();
        }

        public async Task<List<NotificationDto>> GetUserNotificationsAsync(User user)
        {
            if (user == null) throw new ArgumentNullException(nameof(user));
            return await GetUserNotificationsAsync(user.Id);
        }

        public async Task<List<NotificationDto>> GetUserUnreadNotificationsAsync(Guid userId)
        {
            var notifications = await _notificationRepository.GetUserUnreadNotificationsAsync(userId);
            return notifications.Select(n => n.ToDto()).ToList();
        }

        public async Task MarkNotificationAsReadAsync(Guid notificationId)
        {
            var notification = await _notificationRepository.GetById(notificationId);
            if (notification != null && !notification.IsRead)
            {
                notification.IsRead = true;
                _notificationRepository.Update(notification);
            }

            await _unitOfWork.SaveChangesAsync();
        }

        public async Task<List<NotificationDto>> GetUserUnreadNotificationsAsync(User user)
        {
            if (user == null) throw new ArgumentNullException(nameof(user));
            return await GetUserUnreadNotificationsAsync(user.Id);
        }

        public async Task MarkAllNotificationsAsReadAsync(Guid userId)
        {
            var unreadNotifications = await _notificationRepository.GetUserUnreadNotificationsAsync(userId);
            if (unreadNotifications != null && unreadNotifications.Any())
            {
                foreach (var notification in unreadNotifications)
                {
                    notification.IsRead = true;
                    _notificationRepository.Update(notification);
                }
                await _unitOfWork.SaveChangesAsync();
            }
        }
    }
}
