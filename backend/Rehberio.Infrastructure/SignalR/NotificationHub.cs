using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Services;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Rehberio.Infrastructure.SignalR
{
    [Authorize]
    public class NotificationHub : Hub<INotificationClient>
    {
        private readonly INotificationService _notificationService;
        public NotificationHub(INotificationService notificationService) 
        {
            _notificationService = notificationService;
        }

        public override async Task OnConnectedAsync()
        {
            var userId = Guid.Parse(Context.UserIdentifier);
            var dtos = await _notificationService.GetUserNotificationsAsync(userId);
            await Clients.User(Context.UserIdentifier).ReceiveNotificationHistory(dtos);
            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            await base.OnDisconnectedAsync(exception);
        }

        public async Task MarkAsRead(Guid notificationId)
        {
            await _notificationService.MarkNotificationAsReadAsync(notificationId);
        }

        public async Task MarkAllAsRead()
        {
            var userId = Guid.Parse(Context.UserIdentifier);
            await _notificationService.MarkAllNotificationsAsReadAsync(userId);
        }
    }
}
