using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Wishlist.Queries.GetWishlistByCustomer
{
    public class GetWishlistByCustomerQueryHandler : IRequestHandler<GetWishlistByCustomerQuery, IEnumerable<TourDto>>
    {
        private readonly ICustomerRepository _customerRepository;

        public GetWishlistByCustomerQueryHandler(ICustomerRepository customerRepository)
        {
            _customerRepository = customerRepository;
        }

        public async Task<IEnumerable<TourDto>> Handle(GetWishlistByCustomerQuery request, CancellationToken cancellationToken)
        {
            var customer = await _customerRepository.GetCustomerWithWishlistAsync(request.CustomerId);
            if (customer == null) throw new Exception("Customer not found.");

            return customer.Wishlist.Select(t => t.ToDto()).ToList();
        }
    }
}
