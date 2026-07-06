using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Exceptions;

namespace Rehberio.Application.Features.Auth.Commands.Login
{
    public class LoginCommandHandler : IRequestHandler<LoginCommand, string>
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly IJwtProvider _jwtProvider;

        public LoginCommandHandler(IUserRepository userRepository, IPasswordHasher passwordHasher, IJwtProvider jwtProvider)
        {
            _userRepository = userRepository;
            _passwordHasher = passwordHasher;
            _jwtProvider = jwtProvider;
        }

        public async Task<string> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailOrPhoneAsync(request.EmailOrPhone);
            if (user is null)
                throw new InvalidCredentialsException();

            var isValid = _passwordHasher.Verify(request.Password, user.HashedPassword);
            if (!isValid)
                throw new InvalidCredentialsException();

            return _jwtProvider.GenerateToken(user);
        }
    }
}
