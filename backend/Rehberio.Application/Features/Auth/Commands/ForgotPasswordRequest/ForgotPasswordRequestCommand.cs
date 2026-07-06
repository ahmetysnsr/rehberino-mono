using MediatR;

namespace Rehberio.Application.Features.Auth.Commands.ForgotPasswordRequest
{
    public record ForgotPasswordRequestCommand(string Email) : IRequest;
}
