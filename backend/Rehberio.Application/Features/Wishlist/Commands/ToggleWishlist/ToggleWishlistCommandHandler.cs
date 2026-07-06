using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Wishlist.Commands.ToggleWishlist
{
    public class ToggleWishlistCommandHandler : IRequestHandler<ToggleWishlistCommand, bool>
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly ITourRepository _tourRepository;
        private readonly IUnitOfWork _unitOfWork;

        public ToggleWishlistCommandHandler(ICustomerRepository customerRepository, ITourRepository tourRepository, IUnitOfWork unitOfWork)
        {
            _customerRepository = customerRepository;
            _tourRepository = tourRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(ToggleWishlistCommand request, CancellationToken cancellationToken)
        {
            var customer = await _customerRepository.GetCustomerWithWishlistAsync(request.CustomerId);
            if (customer == null) throw new Exception("Customer not found.");

            var tour = await _tourRepository.GetById(request.TourId);
            if (tour == null) throw new Exception("Tour not found.");

            // Domain methods AddLikedTour / RemoveLikedTour
            if (customer.Wishlist.Contains(tour))
            {
                customer.RemoveLikedTour(tour);
            }
            else
            {
                customer.AddLikedTour(tour);
            }

            _customerRepository.Update(customer);
            await _unitOfWork.SaveChangesAsync();

            return customer.Wishlist.Contains(tour); // Returns true if added, false if removed
        }
    }
}
