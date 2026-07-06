using MediatR;
using System;

namespace Rehberio.Application.Features.Organizers.Commands.DeleteOrganizer
{
    public record DeleteOrganizerCommand(Guid OrganizerId) : IRequest;
}
