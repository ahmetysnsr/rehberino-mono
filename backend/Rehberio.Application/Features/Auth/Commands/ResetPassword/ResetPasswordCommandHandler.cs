using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application;
using System;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Auth.Commands.ResetPassword
{
    public class ResetPasswordCommandHandler : IRequestHandler<ResetPasswordCommand>
    {
        private readonly IUserRepository _userRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordHasher _passwordHasher;

        public ResetPasswordCommandHandler(IUserRepository userRepository, IUnitOfWork unitOfWork, IPasswordHasher passwordHasher)
        {
            _userRepository = userRepository;
            _unitOfWork = unitOfWork;
            _passwordHasher = passwordHasher;
        }

        public async Task Handle(ResetPasswordCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailOrPhoneAsync(request.Email);
            if (user == null)
                throw new KeyNotFoundException("Kullanıcı bulunamadı.");

            if (user.EmailVerificationCode != request.Code || user.EmailCodeExpiration < DateTime.UtcNow)
                throw new InvalidOperationException("Geçersiz veya süresi dolmuş doğrulama kodu.");

            var hashedPassword = _passwordHasher.Hash(request.NewPassword);
            user.UpdatePassword(hashedPassword);

            // Clear reset code
            user.EmailVerificationCode = null;
            user.EmailCodeExpiration = null;

            // Since they proved ownership of the email by providing the reset code sent to it, we can also mark email as verified!
            user.IsEmailVerified = true;

            _userRepository.Update(user);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}
