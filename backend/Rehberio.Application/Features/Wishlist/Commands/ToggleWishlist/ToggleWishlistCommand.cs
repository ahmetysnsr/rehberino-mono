using MediatR;
using System;

namespace Rehberio.Application.Features.Wishlist.Commands.ToggleWishlist
{
    public class ToggleWishlistCommand : IRequest<bool>
    {
        public Guid TourId { get; set; }
        public Guid CustomerId { get; set; }

        public ToggleWishlistCommand() { }

        public ToggleWishlistCommand(Guid tourId)
        {
            TourId = tourId;
        }

        public ToggleWishlistCommand(Guid customerId, Guid tourId)
        {
            CustomerId = customerId;
            TourId = tourId;
        }
    }
}
