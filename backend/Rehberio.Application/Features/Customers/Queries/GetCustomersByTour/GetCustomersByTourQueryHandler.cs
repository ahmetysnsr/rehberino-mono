using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Customers.Queries.GetCustomersByTour
{
    public class GetCustomersByTourQueryHandler : IRequestHandler<GetCustomersByTourQuery, IEnumerable<CustomerDto>>
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly ITourRepository _tourRepository;

        public GetCustomersByTourQueryHandler(ICustomerRepository customerRepository, ITourRepository tourRepository)
        {
            _customerRepository = customerRepository;
            _tourRepository = tourRepository;
        }

        public async Task<IEnumerable<CustomerDto>> Handle(GetCustomersByTourQuery request, CancellationToken cancellationToken)
        {
            var tour = await _tourRepository.GetById(request.TourId);
            if (tour == null)
                throw new Exception("Tour not found");

            if (tour.MainOrganizerId != request.OrganizerId)
                throw new UnauthorizedAccessException("Bu turun katılımcı listesini görüntüleme yetkiniz yok.");

            var customers = await _customerRepository.GetCustomersByTourAsync(tour);
            return customers.Select(c => c.ToDto()).ToList();
        }
    }
}
