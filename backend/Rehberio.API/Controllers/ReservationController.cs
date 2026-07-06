using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rehberio.API.Extensions;
using Rehberio.Application.Features.Reservations.Commands.AcceptReservation;
using Rehberio.Application.Features.Reservations.Commands.CancelReservation;
using Rehberio.Application.Features.Reservations.Commands.CreateReservation;
using Rehberio.Application.Features.Reservations.Queries.GetReservationsByCustomer;
using Rehberio.Application.Features.Reservations.Queries.GetReservationsByTour;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/reservations")]
    public class ReservationController : Controller
    {
        private readonly IMediator _mediator;

        public ReservationController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> CreateReservation([FromBody] CreateReservationCommand command)
        {
            command.CustomerId = User.GetUserId();
            var reservationId = await _mediator.Send(command);
            return Ok(new { Id = reservationId, Message = "Rezervasyon başarıyla oluşturuldu." });
        }

        [HttpGet("my-reservations")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> GetMyReservations([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var customerId = User.GetUserId();
            var reservations = await _mediator.Send(new GetReservationsByCustomerQuery(customerId, pageNumber, pageSize));
            return Ok(reservations);
        }

        [HttpGet("by-tour/{tourId}")]
        [Authorize(Roles = "TourCompany,TourGuide")]
        public async Task<IActionResult> GetReservationsByTour(Guid tourId, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var organizerId = User.GetUserId();
            var reservations = await _mediator.Send(new GetReservationsByTourQuery(tourId, organizerId, pageNumber, pageSize));
            return Ok(reservations);
        }

        [HttpPut("{id}/confirm")]
        [Authorize(Roles = "TourCompany,TourGuide")]
        public async Task<IActionResult> ConfirmReservation(Guid id)
        {
            var command = new AcceptReservationCommand(id) { OrganizerId = User.GetUserId() };
            await _mediator.Send(command);
            return NoContent();
        }

        [HttpPut("{id}/cancel")]
        [Authorize] // Hem müşteri hem organizatör iptal edebilir
        public async Task<IActionResult> CancelReservation(Guid id)
        {
            var command = new CancelReservationCommand(id) { UserId = User.GetUserId() };
            await _mediator.Send(command);
            return NoContent();
        }
    }
}
