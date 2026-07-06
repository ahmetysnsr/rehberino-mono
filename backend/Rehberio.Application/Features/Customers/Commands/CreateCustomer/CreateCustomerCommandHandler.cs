using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Domain.Entities;
using Rehberio.Application.Models;
using Rehberio.Application;
using System;
using System.Security.Cryptography;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Customers.Commands.CreateCustomer
{
    public class CreateCustomerCommandHandler : IRequestHandler<CreateCustomerCommand, RegisterResult>
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordHasher _passwordHasher;
        private readonly IUserRepository _userRepository;
        private readonly IEmailService _emailService;
        private readonly IJwtProvider _jwtProvider;

        public CreateCustomerCommandHandler(ICustomerRepository customerRepository, IUnitOfWork unitOfWork,
            IPasswordHasher passwordHasher, IUserRepository userRepository, IEmailService emailService,
            IJwtProvider jwtProvider)
        {
            _customerRepository = customerRepository;
            _unitOfWork = unitOfWork;
            _passwordHasher = passwordHasher;
            _userRepository = userRepository;
            _emailService = emailService;
            _jwtProvider = jwtProvider;
        }

        public async Task<RegisterResult> Handle(CreateCustomerCommand request, CancellationToken cancellationToken)
        {
            if (await _userRepository.IsEmailInUseAsync(request.Email))
                throw new Exception("Bu e-posta adresi zaten kullanımda.");

            if (!string.IsNullOrEmpty(request.Phone) && await _userRepository.IsPhoneInUseAsync(request.Phone))
                throw new Exception("Bu telefon numarası zaten kullanımda.");

            string hashedPassword = _passwordHasher.Hash(request.Password);
            var customer = Customer.Create(request.Name, request.Email, request.Phone, hashedPassword);
            var newCode = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();

            // Senaryo 1: Kullanıcı Email girdi ise
            if (!string.IsNullOrEmpty(request.Email))
            {
                customer.EmailVerificationCode = newCode;
                customer.EmailCodeExpiration = DateTime.UtcNow.AddMinutes(15);

                await _customerRepository.AddAsync(customer);
                await _unitOfWork.SaveChangesAsync();

                if (request.SendVerificationEmail)
                {
                    try
                    {
                        await _emailService.SendVerificationEmailAsync(customer.Email, newCode);
                    }
                    catch (Exception emailEx)
                    {
                        // In development / local environment, we do not want registration to fail completely if email sending fails.
                        // We keep the user in the database with their verification code so they can verify using the code from the database.
                        Console.WriteLine($"[WARNING] Verification email could not be sent to {customer.Email}. Error: {emailEx.Message}");
                    }
                }
                else
                {
                    customer.IsEmailVerified = true;
                    customer.EmailVerificationCode = null;
                    customer.EmailCodeExpiration = null;
                    await _unitOfWork.SaveChangesAsync();
                }
            }
            // Senaryo 2: Kullanıcı Email GİRMEDİ ama Telefon girdi ise
            else if (!string.IsNullOrEmpty(request.Phone))
            {
                customer.PhoneVerificationCode = newCode;
                customer.PhoneCodeExpiration = DateTime.UtcNow.AddMinutes(15);

                await _customerRepository.AddAsync(customer);
                await _unitOfWork.SaveChangesAsync();

                // await _smsService.SendSmsAsync(customer.Phone, newCode); // SMS servisin neyse onu çağır
            }
            else
            {
                throw new Exception("Kayıt için en az bir e-posta veya telefon numarası gereklidir.");
            }

            var token = _jwtProvider.GenerateToken(customer);
            return new RegisterResult(customer.Id, token);
        }
    }
}
