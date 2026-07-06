using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rehberio.API.Extensions;
using Rehberio.Application.Features.Wishlist.Commands.ToggleWishlist;
using Rehberio.Application.Features.Wishlist.Queries.GetWishlistByCustomer;
using System;
using System.Threading.Tasks;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/wishlist")]
    public class WishlistController : Controller
    {
        private readonly IMediator _mediator;

        public WishlistController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> GetMyWishlist()
        {
            var customerId = User.GetUserId();
            var tours = await _mediator.Send(new GetWishlistByCustomerQuery(customerId));
            return Ok(tours);
        }

        [HttpPost("toggle/{tourId}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> ToggleWishlist(Guid tourId)
        {
            var command = new ToggleWishlistCommand(tourId) { CustomerId = User.GetUserId() };
            var isAdded = await _mediator.Send(command);
            return Ok(new { IsAdded = isAdded, Message = isAdded ? "Tur favorilere eklendi." : "Tur favorilerden çıkarıldı." });
        }
    }
}
