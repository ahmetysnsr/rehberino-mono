using Microsoft.AspNetCore.Authorization;
using Rehberio.API.Extensions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Domain.Entities;
using Rehberio.Infrastructure.SignalR;
using System;
using System.Threading.Tasks;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/notifications")]
    public class NotificationController : Controller
    {
        private readonly INotificationService _notificationService;
        private readonly INotificationRepository _notificationRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IHubContext<NotificationHub, INotificationClient> _hubContext;

        public NotificationController(
            INotificationService notificationService,
            INotificationRepository notificationRepository,
            IUnitOfWork unitOfWork,
            IHubContext<NotificationHub, INotificationClient> hubContext)
        {
            _notificationService = notificationService;
            _notificationRepository = notificationRepository;
            _unitOfWork = unitOfWork;
            _hubContext = hubContext;
        }

        /// <summary>
        /// Belirli bir kullanıcıya manuel bildirim gönderir, veritabanına kaydeder ve SignalR ile anlık iletir.
        /// </summary>
        /// <remarks>
        /// NOT: Canlı ortamda bu endpoint [Authorize(Roles = "Admin")] gibi bir korumaya alınmalıdır.
        /// </remarks>
        [HttpPost("send")]
        public async Task<IActionResult> SendNotification([FromBody] SendNotificationRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Message))
            {
                return BadRequest("Mesaj boş olamaz.");
            }

            var notification = new Notification(request.Message, request.Type, request.UserId);
            await _notificationRepository.AddAsync(notification);
            await _unitOfWork.SaveChangesAsync();

            // SignalR ile canlı gönder
            await _notificationService.SendNotificationAsync(notification);

            return Ok(new { Message = "Bildirim başarıyla gönderildi ve kaydedildi.", NotificationId = notification.Id });
        }

        /// <summary>
        /// Bağlı olan tüm kullanıcılara canlı yayında anlık bildirim fırlatır (Veritabanına kaydedilmez).
        /// </summary>
        /// <remarks>
        /// NOT: Canlı ortamda bu endpoint [Authorize(Roles = "Admin")] gibi bir korumaya alınmalıdır.
        /// </remarks>
        [HttpPost("broadcast")]
        public async Task<IActionResult> BroadcastNotification([FromBody] BroadcastNotificationRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Message))
            {
                return BadRequest("Mesaj boş olamaz.");
            }

            var dto = new NotificationDto
            {
                Id = Guid.NewGuid(),
                Message = request.Message,
                Type = request.Type,
                IsRead = false,
                CreatedDate = DateTime.UtcNow
            };

            // Bağlı tüm kullanıcılara yayınla
            await _hubContext.Clients.All.ReceiveNotification(dto);

            return Ok(new { Message = "Genel bildirim başarıyla yayınlandı." });
        }

        /// <summary>
        /// Giriş yapmış kullanıcının tüm bildirimlerini getirir.
        /// </summary>
        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetUserNotifications()
        {
            var userId = User.GetUserId();
            var notifications = await _notificationService.GetUserNotificationsAsync(userId);
            return Ok(notifications);
        }

        /// <summary>
        /// Giriş yapmış kullanıcının okunmamış bildirimlerini getirir.
        /// </summary>
        [HttpGet("unread")]
        [Authorize]
        public async Task<IActionResult> GetUserUnreadNotifications()
        {
            var userId = User.GetUserId();
            var unreadNotifications = await _notificationService.GetUserUnreadNotificationsAsync(userId);
            return Ok(unreadNotifications);
        }

        /// <summary>
        /// Belirli bir bildiriyi okundu olarak işaretler.
        /// </summary>
        [HttpPut("{id}/read")]
        [Authorize]
        public async Task<IActionResult> MarkAsRead(Guid id)
        {
            await _notificationService.MarkNotificationAsReadAsync(id);
            await _unitOfWork.SaveChangesAsync();
            return NoContent();
        }

        /// <summary>
        /// Tüm bildirimleri okundu olarak işaretler.
        /// </summary>
        [HttpPut("read-all")]
        [Authorize]
        public async Task<IActionResult> MarkAllAsRead()
        {
            var userId = User.GetUserId();
            await _notificationService.MarkAllNotificationsAsReadAsync(userId);
            await _unitOfWork.SaveChangesAsync();
            return NoContent();
        }
    }

    public class SendNotificationRequest
    {
        public Guid UserId { get; set; }
        public string Message { get; set; } = string.Empty;
        public NotificationType Type { get; set; }
    }

    public class BroadcastNotificationRequest
    {
        public string Message { get; set; } = string.Empty;
        public NotificationType Type { get; set; }
    }
}
