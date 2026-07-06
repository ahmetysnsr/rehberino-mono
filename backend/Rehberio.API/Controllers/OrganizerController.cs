using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Rehberio.API.Extensions;
using Rehberio.Application.Features.Organizers.Commands.CreateOrganizer;
using Rehberio.Application.Features.Organizers.Commands.DeleteOrganizer;
using Rehberio.Application.Features.Organizers.Commands.UpdateOrganizer;
using Rehberio.Application.Features.Organizers.Queries.GetCoOrganizersByTour;
using Rehberio.Application.Features.Organizers.Queries.GetOrganizerByTour;
using Rehberio.Application.Features.Organizers.Queries.GetOrganizerInfo;
using Rehberio.Application.Features.Organizers.Queries.GetAllOrganizers;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/organizers")]
    public class OrganizerController : Controller
    {
        private readonly IMediator _mediator;

        public OrganizerController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("by-tour/{tourId}")]
        public async Task<IActionResult> GetOrganizerByTour(Guid tourId)
        {
            var organizer = await _mediator.Send(new GetOrganizerByTourQuery(tourId));
            if (organizer == null)
                return NotFound();

            return Ok(organizer);
        }

        [HttpGet("by-tour/{tourId}/co-organizers")]
        public async Task<IActionResult> GetCoOrganizersByTour(Guid tourId)
        {
            var organizers = await _mediator.Send(new GetCoOrganizersByTourQuery(tourId));
            return Ok(organizers);
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrganizer([FromBody] CreateOrganizerRequest request)
        {
            if (!Enum.TryParse<OrganizerType>(request.OrganizerType, ignoreCase: true, out var organizerType))
            {
                return BadRequest("Invalid organizerType. Use TourCompany or TourGuide.");
            }

            var result = await _mediator.Send(new CreateOrganizerCommand(
                request.Name,
                request.Email,
                request.Phone,
                request.Password,
                request.Bio,
                organizerType,
                request.LanguageIds,
                SendVerificationEmail: true,
                request.ProfilePictureUrl));

            return Ok(result);
        }

        [HttpGet]
        public async Task<IActionResult> GetAllOrganizers()
        {
            var organizers = await _mediator.Send(new GetAllOrganizersQuery());
            return Ok(organizers);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrganizerInfo(Guid id)
        {
            var organizer = await _mediator.Send(new GetOrganizerInfoQuery(id));
            if (organizer == null)  return NotFound();
            return Ok(organizer);
        }

        [HttpPut("{organizerId}")]
        [Authorize(Roles = "TourCompany,TourGuide,Organizer")]
        public async Task<IActionResult> UpdateOrganizer(Guid organizerId, [FromBody] UpdateOrganizerRequest request)
        {
            var currentUserId = User.GetUserId();
            if (currentUserId != organizerId)
            {
                return StatusCode(403, "Sadece kendi profilinizi güncelleyebilirsiniz.");
            }

            if (!Enum.TryParse<OrganizerType>(request.OrganizerType, ignoreCase: true, out var organizerType))
            {
                return BadRequest("Invalid organizerType. Use TourCompany or TourGuide.");
            }

            var token = await _mediator.Send(new UpdateOrganizerCommand(
                organizerId,
                request.Name,
                request.Email,
                request.Phone,
                request.Password,
                request.Bio,
                organizerType,
                request.ProfilePictureUrl,
                request.LanguageIds));

            return Ok(new { token });
        }

        [HttpDelete("{organizerId}")]
        [Authorize(Roles = "TourCompany,TourGuide,Organizer")]
        public async Task<IActionResult> DeleteOrganizer(Guid organizerId)
        {
            var currentUserId = User.GetUserId();
            if (currentUserId != organizerId)
            {
                return StatusCode(403, "Sadece kendi profilinizi silebilirsiniz.");
            }

            await _mediator.Send(new DeleteOrganizerCommand(organizerId));
            return NoContent();
        }
    }

    public record CreateOrganizerRequest(
        string Name,
        string? Email,
        string? Phone,
        string Password,
        string? Bio,
        string OrganizerType,
        List<Guid>? LanguageIds = null,
        string? ProfilePictureUrl = null);

    public record UpdateOrganizerRequest(
        string Name,
        string? Email,
        string? Phone,
        string Password,
        string? Bio,
        string OrganizerType,
        string? ProfilePictureUrl = null,
        List<Guid>? LanguageIds = null);
}
