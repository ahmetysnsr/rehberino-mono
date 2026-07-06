using MediatR;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Wishlist.Queries.GetWishlistByCustomer
{
    public record GetWishlistByCustomerQuery(Guid CustomerId) : IRequest<IEnumerable<TourDto>>;
}
