using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using System;
using System.Security.Cryptography;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Auth.Commands.RequestVerificationCode
{
    public class RequestVerificationCodeCommandHandler : IRequestHandler<RequestVerificationCodeCommand>
    {
        private readonly IUserRepository _userRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IEmailService _emailService;

        public RequestVerificationCodeCommandHandler(IUserRepository userRepository, IUnitOfWork unitOfWork, IEmailService emailService)
        {
            _userRepository = userRepository;
            _unitOfWork = unitOfWork;
            _emailService = emailService;
        }

        public async Task Handle(RequestVerificationCodeCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailOrPhoneAsync(request.Email);
            if (user == null)
                throw new KeyNotFoundException("Kullanıcı bulunamadı.");

            var newCode = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
            user.EmailCodeExpiration = DateTime.UtcNow.AddMinutes(15);
            user.EmailVerificationCode = newCode;

            _userRepository.Update(user);
            await _unitOfWork.SaveChangesAsync();

            await _emailService.SendVerificationEmailAsync(request.Email, newCode);
        }
    }
}
