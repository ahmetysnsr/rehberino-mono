using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using System;
using System.Security.Cryptography;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Auth.Commands.ForgotPasswordRequest
{
    public class ForgotPasswordRequestCommandHandler : IRequestHandler<ForgotPasswordRequestCommand>
    {
        private readonly IUserRepository _userRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IEmailService _emailService;

        public ForgotPasswordRequestCommandHandler(IUserRepository userRepository, IUnitOfWork unitOfWork, IEmailService emailService)
        {
            _userRepository = userRepository;
            _unitOfWork = unitOfWork;
            _emailService = emailService;
        }

        public async Task Handle(ForgotPasswordRequestCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailOrPhoneAsync(request.Email);
            if (user == null)
                throw new KeyNotFoundException("Kullanıcı bulunamadı.");

            var code = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
            user.EmailCodeExpiration = DateTime.UtcNow.AddMinutes(15);
            user.EmailVerificationCode = code;

            _userRepository.Update(user);
            await _unitOfWork.SaveChangesAsync();

            var subject = "Şifre Sıfırlama Kodu";
            var body = $"<p>Şifrenizi sıfırlamak için kullanacağınız kod: <strong>{code}</strong></p><p>Bu kod 15 dakika geçerlidir.</p>";
            await _emailService.SendEmailAsync(request.Email, subject, body);
        }
    }
}
