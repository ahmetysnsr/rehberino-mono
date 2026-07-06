using MediatR;

namespace Rehberio.Application.Features.Auth.Commands.Login
{
    public record LoginCommand(string EmailOrPhone, string Password) : IRequest<string>;
}
