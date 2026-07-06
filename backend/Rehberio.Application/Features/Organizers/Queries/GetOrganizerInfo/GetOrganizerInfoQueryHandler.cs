using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Organizers.Queries.GetOrganizerInfo
{
    public class GetOrganizerInfoQueryHandler : IRequestHandler<GetOrganizerInfoQuery, OrganizerDto>
    {
        private readonly IOrganizerRepository _organizerRepository;
        public GetOrganizerInfoQueryHandler(IOrganizerRepository organizerRepository)
        {
            _organizerRepository = organizerRepository;
        }

        public async Task<OrganizerDto> Handle(GetOrganizerInfoQuery request, CancellationToken cancellationToken)
        {
            var res = await _organizerRepository.GetById(request.id);
            if (res == null)
                throw new ArgumentException("Organizer not found");
            return res.ToDto();
        }
    }
}
