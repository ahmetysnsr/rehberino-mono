using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Application;
using System;
using System.Threading;
using System.Threading.Tasks;
using System.Security.Cryptography;

namespace Rehberio.Application.Features.Customers.Commands.UpdateCustomer
{
    public class UpdateCustomerCommandHandler : IRequestHandler<UpdateCustomerCommand, string>
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordHasher _passwordHasher;
        private readonly IEmailService _emailService;
        private readonly IJwtProvider _jwtProvider;

        public UpdateCustomerCommandHandler(
            ICustomerRepository customerRepository, 
            IUnitOfWork unitOfWork, 
            IPasswordHasher passwordHasher,
            IEmailService emailService,
            IJwtProvider jwtProvider)
        {
            _customerRepository = customerRepository;
            _unitOfWork = unitOfWork;
            _passwordHasher = passwordHasher;
            _emailService = emailService;
            _jwtProvider = jwtProvider;
        }

        public async Task<string> Handle(UpdateCustomerCommand request, CancellationToken cancellationToken)
        {
            var customer = await _customerRepository.GetById(request.CustomerId);
            if (customer == null)
                throw new Exception("Customer not found");

            // Check if email changed
            var emailChanged = !string.Equals(customer.Email, request.Email, StringComparison.OrdinalIgnoreCase);
            if (emailChanged && !string.IsNullOrWhiteSpace(request.Email))
            {
                customer.IsEmailVerified = false;
                var code = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
                customer.EmailVerificationCode = code;
                customer.EmailCodeExpiration = DateTime.UtcNow.AddMinutes(15);

                await _emailService.SendVerificationEmailAsync(request.Email, code);
            }

            customer.UpdateDetails(request.Name, request.Email, request.Phone);
            _customerRepository.Update(customer);
            await _unitOfWork.SaveChangesAsync();

            return _jwtProvider.GenerateToken(customer);
        }
    }
}
