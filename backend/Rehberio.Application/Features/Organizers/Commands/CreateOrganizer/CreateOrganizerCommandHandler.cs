using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Domain.Entities;
using Rehberio.Application.Models;
using Rehberio.Application;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Organizers.Commands.CreateOrganizer
{
    public class CreateOrganizerCommandHandler : IRequestHandler<CreateOrganizerCommand, RegisterResult>
    {
        private readonly IOrganizerRepository _organizerRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordHasher _passwordHasher;
        private readonly IUserRepository _userRepository;
        private readonly ILanguageRepository _languageRepository;
        private readonly IEmailService _emailService;
        private readonly IJwtProvider _jwtProvider;

        public CreateOrganizerCommandHandler(IOrganizerRepository organizerRepository, IUnitOfWork unitOfWork,
            IPasswordHasher passwordHasher, IUserRepository userRepository, ILanguageRepository languageRepository,
            IEmailService emailService, IJwtProvider jwtProvider)
        {
            _organizerRepository = organizerRepository;
            _unitOfWork = unitOfWork;
            _passwordHasher = passwordHasher;
            _userRepository = userRepository;
            _languageRepository = languageRepository;
            _emailService = emailService;
            _jwtProvider = jwtProvider;
        }

        public async Task<RegisterResult> Handle(CreateOrganizerCommand request, CancellationToken cancellationToken)
        {
            if (await _userRepository.IsEmailInUseAsync(request.Email))
                throw new Exception("Bu e-posta adresi zaten kullanımda.");

            if (!string.IsNullOrEmpty(request.Phone) && await _userRepository.IsPhoneInUseAsync(request.Phone))
                throw new Exception("Bu telefon numarası zaten kullanımda.");

            string hashedPassword = _passwordHasher.Hash(request.Password);
            Organizer organizer = request.OrganizerType switch
            {
                OrganizerType.TourCompany => TourCompany.Create(request.Name, request.Email, request.Phone, hashedPassword, request.Bio),
                OrganizerType.TourGuide => TourGuide.Create(request.Name, request.Email, request.Phone, hashedPassword, request.Bio),
                _ => throw new ArgumentOutOfRangeException(nameof(request.OrganizerType), request.OrganizerType, "Unknown organizer type")
            };

            if (!string.IsNullOrEmpty(request.ProfilePictureUrl))
            {
                organizer.UpdateProfilePicture(request.ProfilePictureUrl);
            }

            if (request.LanguageIds != null && request.LanguageIds.Any())
            {
                var languages = await _languageRepository.GetLanguagesByIdsAsync(request.LanguageIds);
                foreach (var lang in languages)
                {
                    organizer.AddLanguage(lang);
                }
            }

            var newCode = System.Security.Cryptography.RandomNumberGenerator.GetInt32(100000, 1000000).ToString();

            // Senaryo 1: Kullanıcı Email girdi ise
            if (!string.IsNullOrEmpty(request.Email))
            {
                organizer.EmailVerificationCode = newCode;
                organizer.EmailCodeExpiration = DateTime.UtcNow.AddMinutes(15);

                await _organizerRepository.AddAsync(organizer);
                await _unitOfWork.SaveChangesAsync();

                if (request.SendVerificationEmail)
                {
                    try
                    {
                        await _emailService.SendVerificationEmailAsync(organizer.Email, newCode);
                    }
                    catch (Exception emailEx)
                    {
                        // In development / local environment, we do not want registration to fail completely if email sending fails.
                        // We keep the user in the database with their verification code so they can verify using the code from the database.
                        Console.WriteLine($"[WARNING] Verification email could not be sent to {organizer.Email}. Error: {emailEx.Message}");
                    }
                }
                else
                {
                    organizer.IsEmailVerified = true;
                    organizer.EmailVerificationCode = null;
                    organizer.EmailCodeExpiration = null;
                    await _unitOfWork.SaveChangesAsync();
                }
            }
            // Senaryo 2: Kullanıcı Email GİRMEDİ ama Telefon girdi ise
            else if (!string.IsNullOrEmpty(request.Phone))
            {
                organizer.PhoneVerificationCode = newCode;
                organizer.PhoneCodeExpiration = DateTime.UtcNow.AddMinutes(15);

                await _organizerRepository.AddAsync(organizer);
                await _unitOfWork.SaveChangesAsync();
            }
            else
            {
                throw new Exception("Kayıt için en az bir e-posta veya telefon numarası gereklidir.");
            }

            var token = _jwtProvider.GenerateToken(organizer);
            return new RegisterResult(organizer.Id, token);
        }
    }
}
