using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rehberio.API.Extensions;
using Rehberio.Application.Features.Tours.Commands.CreateTour;
using Rehberio.Application.Features.Tours.Commands.DeleteTour;
using Rehberio.Application.Features.Tours.Commands.UpdateTour;
using Rehberio.Application.Features.Tours.Queries.GetAllTours;
using Rehberio.Application.Features.Tours.Queries.GetTourById;
using Rehberio.Application.Features.Tours.Queries.GetTourByOrganizer;
using Rehberio.Application.Features.Tours.Queries.GetTourRecommendations;
using Rehberio.Application.Features.Tours.Queries.GetToursByFilter;
using Rehberio.Infrastructure;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/tours")]
    public class TourController : Controller
    {
        private readonly IMediator _mediator;

        public TourController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllTours([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var tours = await _mediator.Send(new GetAllToursQuery(pageNumber, pageSize));
            return Ok(tours);
        }

        [HttpGet("recommendations")]
        public async Task<IActionResult> GetTourRecommendations()
        {
            var userId = User.Identity?.IsAuthenticated == true ? User.GetUserId() : (Guid?)null;
            var sections = await _mediator.Send(new GetTourRecommendationsQuery(userId));
            return Ok(sections);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTourById(Guid id)
        {
            var tour = await _mediator.Send(new GetTourByIdQuery(id));
            if (tour == null)
                return NotFound();
            return Ok(tour);
        }

        [HttpGet("by-organizer/{organizerId}")]
        public async Task<IActionResult> GetToursByOrganizer(Guid organizerId)
        {
            var tours = await _mediator.Send(new GetTourByOrganizerQuery(organizerId));
            return Ok(tours);
        }

        [HttpPost]
        [Authorize(Roles = "TourCompany,TourGuide")]
        public async Task<IActionResult> CreateTour([FromBody] CreateTourCommand command)
        {
            var newTourId = await _mediator.Send(command);
            return Ok(new { Id = newTourId, Message = "Tur başarıyla oluşturuldu." });
        }

        [HttpPut]
        [Authorize(Roles = "TourCompany,TourGuide")]
        public async Task<IActionResult> UpdateTour([FromBody] UpdateTourCommand command)
        {
            command.OrganizerId = User.GetUserId();
            await _mediator.Send(command);
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "TourCompany,TourGuide")]
        public async Task<IActionResult> DeleteTour(Guid id)
        {
            var command = new DeleteTourCommand(id) { OrganizerId = User.GetUserId() };
            await _mediator.Send(command);
            return NoContent();
        }

        [HttpGet("filter")]
        public async Task<IActionResult> Search([FromQuery] GetToursByFilterQuery query)
        {
            var tours = await _mediator.Send(query);
            return Ok(tours);
        }
    }
}
