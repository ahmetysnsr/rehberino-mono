using MediatR;

namespace Rehberio.Application.Features.Auth.Commands.VerifyEmail
{
    public record VerifyEmailCommand(string Email, string Code) : IRequest<string>;
}
