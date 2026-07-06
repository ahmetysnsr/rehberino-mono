using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rehberio.API.Extensions;
using Rehberio.Application.Features.Comments.Commands.CreateComment;
using Rehberio.Application.Features.Comments.Commands.DeleteComment;
using Rehberio.Application.Features.Comments.Queries.GetCommentsByTour;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/comments")]
    public class CommentController : Controller
    {
        private readonly IMediator _mediator;

        public CommentController(IMediator mediator)
        {
            _mediator = mediator;
        }

        /// <summary>
        /// Belirli bir tura ait yorumları ve ortalama puanı getirir.
        /// </summary>
        [HttpGet("by-tour/{tourId}")]
        public async Task<IActionResult> GetCommentsByTour(Guid tourId)
        {
            var result = await _mediator.Send(new GetCommentsByTourQuery(tourId));
            return Ok(result);
        }

        /// <summary>
        /// Yeni bir yorum/değerlendirme oluşturur. Sadece müşteriler yorum yapabilir.
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> CreateComment([FromBody] CreateCommentCommand command)
        {
            command.UserId = User.GetUserId();
            var commentId = await _mediator.Send(command);
            return Ok(new { Id = commentId, Message = "Yorumunuz başarıyla eklendi." });
        }

        /// <summary>
        /// Bir yorumu soft-delete yapar. Sadece yorumun sahibi silebilir.
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> DeleteComment(Guid id)
        {
            var command = new DeleteCommentCommand(id) { UserId = User.GetUserId() };
            await _mediator.Send(command);
            return NoContent();
        }
    }
}
