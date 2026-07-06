using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rehberio.API.Extensions;
using Rehberio.Application.Features.Customers.Commands.CreateCustomer;
using Rehberio.Application.Features.Customers.Commands.DeleteCustomer;
using Rehberio.Application.Features.Customers.Commands.UpdateCustomer;
using Rehberio.Application.Features.Customers.Queries.GetCustomersByTour;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/customers")]
    public class CustomerController : Controller
    {
        private readonly IMediator _mediator;

        public CustomerController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("by-tour/{tourId}")]
        [Authorize(Roles = "TourCompany,TourGuide")]
        public async Task<IActionResult> GetCustomersByTour(Guid tourId)
        {
            var organizerId = User.GetUserId();
            var customers = await _mediator.Send(new GetCustomersByTourQuery(tourId, organizerId));
            return Ok(customers);
        }

        [HttpPost]
        public async Task<IActionResult> CreateCustomer([FromBody] CreateCustomerRequest request)
        {
            var result = await _mediator.Send(new CreateCustomerCommand(
                request.Name,
                request.Email,
                request.Phone,
                request.Password));

            return Ok(result);
        }

        [HttpPut("{customerId}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> UpdateCustomer(Guid customerId, [FromBody] UpdateCustomerRequest request)
        {
            if (User.GetUserId() != customerId) return Forbid();
            var token = await _mediator.Send(new UpdateCustomerCommand(
                customerId,
                request.Name,
                request.Email,
                request.Phone,
                request.Password));

            return Ok(new { token });
        }

        [HttpPut("{customerId}/change-password")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> ChangePassword(Guid customerId)
        {
            if (User.GetUserId() != customerId) return Forbid();

            return NoContent();
        }

        [HttpDelete("{customerId}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> DeleteCustomer(Guid customerId)
        {
            if (User.GetUserId() != customerId) return Forbid();
            await _mediator.Send(new DeleteCustomerCommand(customerId));
            return NoContent();
        }
    }

    public record CreateCustomerRequest(
        string Name,
        string? Email,
        string? Phone,
        string Password);

    public record UpdateCustomerRequest(
        string Name,
        string? Email,
        string? Phone,
        string Password);
}
