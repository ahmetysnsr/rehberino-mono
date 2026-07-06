using MediatR;
using System;

namespace Rehberio.Application.Features.Customers.Commands.DeleteCustomer
{
    public record DeleteCustomerCommand(Guid CustomerId) : IRequest;
}
