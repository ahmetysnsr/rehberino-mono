using MediatR;
using Rehberio.Application.DTOs;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Organizers.Queries.GetAllOrganizers
{
    public record GetAllOrganizersQuery : IRequest<List<OrganizerDto>>;
}
