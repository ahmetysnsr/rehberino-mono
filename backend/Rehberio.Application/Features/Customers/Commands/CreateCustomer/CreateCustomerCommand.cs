using MediatR;
using System;
using Rehberio.Application.Models;

namespace Rehberio.Application.Features.Customers.Commands.CreateCustomer
{
    public record CreateCustomerCommand(
        string Name,
        string? Email,
        string? Phone,
        string Password,
        bool SendVerificationEmail = true) : IRequest<RegisterResult>;
}
