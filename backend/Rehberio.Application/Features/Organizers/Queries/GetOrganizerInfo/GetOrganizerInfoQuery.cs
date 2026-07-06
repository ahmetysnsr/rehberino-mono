using MediatR;
using Rehberio.Application.DTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Organizers.Queries.GetOrganizerInfo
{
    public record GetOrganizerInfoQuery(Guid id) : IRequest<OrganizerDto>;
}
