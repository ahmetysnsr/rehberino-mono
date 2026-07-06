using MediatR;
using Rehberio.Application.Features.Organizers.Commands.CreateOrganizer;
using System;

namespace Rehberio.Application.Features.Organizers.Commands.UpdateOrganizer
{
    public record UpdateOrganizerCommand(
        Guid OrganizerId,
        string Name,
        string? Email,
        string? Phone,
        string Password,
        string? Bio,
        OrganizerType OrganizerType,
        string? ProfilePictureUrl = null,
        List<Guid>? LanguageIds = null) : IRequest<string>;
}
