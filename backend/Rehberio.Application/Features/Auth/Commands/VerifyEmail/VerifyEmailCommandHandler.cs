using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application;
using System;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Auth.Commands.VerifyEmail
{
    public class VerifyEmailCommandHandler : IRequestHandler<VerifyEmailCommand, string>
    {
        private readonly IUserRepository _userRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IJwtProvider _jwtProvider;

        public VerifyEmailCommandHandler(IUserRepository userRepository, IUnitOfWork unitOfWork, IJwtProvider jwtProvider)
        {
            _userRepository = userRepository;
            _unitOfWork = unitOfWork;
            _jwtProvider = jwtProvider;
        }

        public async Task<string> Handle(VerifyEmailCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailOrPhoneAsync(request.Email);
            if (user == null)
                throw new KeyNotFoundException("Kullanıcı bulunamadı.");

            if (user.EmailVerificationCode != request.Code || user.EmailCodeExpiration < DateTime.UtcNow)
                    throw new InvalidOperationException("Geçersiz veya süresi dolmuş doğrulama kodu.");

            user.IsEmailVerified = true;
            user.EmailVerificationCode = null;
            user.EmailCodeExpiration = null;

            _userRepository.Update(user);
            await _unitOfWork.SaveChangesAsync();

            return _jwtProvider.GenerateToken(user);
        }
    }
}
