using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Organizers.Queries.GetAllOrganizers
{
    public class GetAllOrganizersQueryHandler : IRequestHandler<GetAllOrganizersQuery, List<OrganizerDto>>
    {
        private readonly IOrganizerRepository _organizerRepository;

        public GetAllOrganizersQueryHandler(IOrganizerRepository organizerRepository)
        {
            _organizerRepository = organizerRepository;
        }

        public async Task<List<OrganizerDto>> Handle(GetAllOrganizersQuery request, CancellationToken cancellationToken)
        {
            var organizers = await _organizerRepository.GetAllAsync();
            return organizers.Select(o => o.ToDto()).ToList();
        }
    }
}
