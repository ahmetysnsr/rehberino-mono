using MediatR;
using System;
using System.Collections.Generic;
using Rehberio.Application.Models;

namespace Rehberio.Application.Features.Organizers.Commands.CreateOrganizer
{
    public record CreateOrganizerCommand(
        string Name,
        string? Email,
        string? Phone,
        string Password,
        string? Bio,
        OrganizerType OrganizerType,
        List<Guid>? LanguageIds = null,
        bool SendVerificationEmail = true,
        string? ProfilePictureUrl = null) : IRequest<RegisterResult>;

    public enum OrganizerType
    {
        TourCompany = 0,
        TourGuide = 1
    }
}
