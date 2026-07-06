using MediatR;
using Rehberio.Application.Features.Organizers.Commands.CreateOrganizer;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Application;
using Rehberio.Domain.Entities;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Security.Cryptography;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Organizers.Commands.UpdateOrganizer
{
    public class UpdateOrganizerCommandHandler : IRequestHandler<UpdateOrganizerCommand, string>
    {
        private readonly IOrganizerRepository _organizerRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordHasher _passwordHasher;
        private readonly ILanguageRepository _languageRepository;
        private readonly IEmailService _emailService;
        private readonly IJwtProvider _jwtProvider;

        public UpdateOrganizerCommandHandler(
            IOrganizerRepository organizerRepository, 
            IUnitOfWork unitOfWork, 
            IPasswordHasher passwordHasher, 
            ILanguageRepository languageRepository,
            IEmailService emailService,
            IJwtProvider jwtProvider)
        {
            _organizerRepository = organizerRepository;
            _unitOfWork = unitOfWork;
            _passwordHasher = passwordHasher;
            _languageRepository = languageRepository;
            _emailService = emailService;
            _jwtProvider = jwtProvider;
        }

        public async Task<string> Handle(UpdateOrganizerCommand request, CancellationToken cancellationToken)
        {
            var organizer = await _organizerRepository.GetById(request.OrganizerId);
            if (organizer == null)
                throw new Exception("Organizer not found");

            if (request.OrganizerType == OrganizerType.TourCompany && organizer is not TourCompany)
                throw new Exception("Organizer type mismatch: expected TourCompany");

            if (request.OrganizerType == OrganizerType.TourGuide && organizer is not TourGuide)
                throw new Exception("Organizer type mismatch: expected TourGuide");

            // Check if email changed
            var emailChanged = !string.Equals(organizer.Email, request.Email, StringComparison.OrdinalIgnoreCase);
            if (emailChanged && !string.IsNullOrWhiteSpace(request.Email))
            {
                organizer.IsEmailVerified = false;
                var code = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
                organizer.EmailVerificationCode = code;
                organizer.EmailCodeExpiration = DateTime.UtcNow.AddMinutes(15);

                await _emailService.SendVerificationEmailAsync(request.Email, code);
            }

            string hashedPassword = _passwordHasher.Hash(request.Password);
            organizer.UpdateDetails(request.Name, request.Email, request.Phone, hashedPassword, request.Bio);
            
            if (request.ProfilePictureUrl != null)
            {
                organizer.UpdateProfilePicture(request.ProfilePictureUrl);
            }

            if (request.LanguageIds != null)
            {
                organizer.ClearLanguages();
                if (request.LanguageIds.Any())
                {
                    var languages = await _languageRepository.GetLanguagesByIdsAsync(request.LanguageIds);
                    foreach (var lang in languages)
                    {
                        organizer.AddLanguage(lang);
                    }
                }
            }

            _organizerRepository.Update(organizer);
            await _unitOfWork.SaveChangesAsync();

            return _jwtProvider.GenerateToken(organizer);
        }
    }
}
