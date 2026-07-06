using Rehberio.Application.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Rehberio.Infrastructure.SignalR
{
    public interface INotificationClient
    {
        Task ReceiveNotification(NotificationDto notification);
        Task ReceiveNotificationHistory(List<NotificationDto> notifications);
    }
}
