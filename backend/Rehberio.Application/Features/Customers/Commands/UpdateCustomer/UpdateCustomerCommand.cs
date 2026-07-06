using MediatR;
using System;

namespace Rehberio.Application.Features.Customers.Commands.UpdateCustomer
{
    public record UpdateCustomerCommand(
        Guid CustomerId,
        string Name,
        string? Email,
        string? Phone,
        string Password) : IRequest<string>;
}
