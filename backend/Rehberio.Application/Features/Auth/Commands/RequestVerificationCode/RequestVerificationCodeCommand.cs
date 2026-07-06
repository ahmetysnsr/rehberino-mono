using MediatR;

namespace Rehberio.Application.Features.Auth.Commands.RequestVerificationCode
{
    public record RequestVerificationCodeCommand(string Email) : IRequest;
}
