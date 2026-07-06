using MediatR;
using Rehberio.Application.Repositories;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Organizers.Commands.DeleteOrganizer
{
    public class DeleteOrganizerCommandHandler : IRequestHandler<DeleteOrganizerCommand>
    {
        private readonly IOrganizerRepository _organizerRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteOrganizerCommandHandler(IOrganizerRepository organizerRepository, IUnitOfWork unitOfWork)
        {
            _organizerRepository = organizerRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(DeleteOrganizerCommand request, CancellationToken cancellationToken)
        {
            var organizer = await _organizerRepository.GetById(request.OrganizerId);
            if (organizer == null)
                throw new Exception("Organizer not found");

            _organizerRepository.Delete(organizer);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}
