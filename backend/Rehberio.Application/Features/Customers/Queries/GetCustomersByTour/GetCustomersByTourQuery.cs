using MediatR;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Customers.Queries.GetCustomersByTour
{
    public record GetCustomersByTourQuery(Guid TourId, Guid OrganizerId) : IRequest<IEnumerable<CustomerDto>>;
}
