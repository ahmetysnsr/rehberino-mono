using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public class Notification : BaseEntity
    {
        private Notification() { } // It is created for EF Core/ORM 
        public Notification(string message, NotificationType type, User to)
        {
            Message = message;
            Type = type;
            To = to;
            ToId = to.Id;
        }

        public Notification(string message, NotificationType type, Guid toId)
        {
            Message = message;
            Type = type;
            ToId = toId;
        }

        public string Message { get; set; }
        public NotificationType Type { get; set; }
        public User To { get; set; } = null!;
        public Guid ToId { get; set; }
        public bool IsRead { get; set; } = false;
    }


    public enum NotificationType
    {
        Info,
        Warning,
        Success,
        Error,
        ComingReservation,
        ApprovedReservation,
        RejectedReservation
    }
}
