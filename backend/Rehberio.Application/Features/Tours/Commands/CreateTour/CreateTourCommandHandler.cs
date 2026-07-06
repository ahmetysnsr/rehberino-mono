using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Tours.Commands.CreateTour
{
    public class CreateTourCommandHandler : IRequestHandler<CreateTourCommand, Guid>
    {
        private readonly ITourRepository _tourRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IOrganizerRepository _organizerRepository;
        public CreateTourCommandHandler(ITourRepository tourRepository, IUnitOfWork unitOfWork, IOrganizerRepository organizerRepository)
        {
            _tourRepository = tourRepository;
            _unitOfWork = unitOfWork;
            _organizerRepository = organizerRepository;
        }

        public async Task<Guid> Handle(CreateTourCommand request, CancellationToken cancellationToken)
        {
            var organizer = await _organizerRepository.GetById(request.OrganizerId);
            if (organizer == null)
                throw new Exception("Organizer not found");

            var newTour = request.EndDate.HasValue
                ? Tour.CreateWithEndDate(request.Title, request.Description, request.Price, request.Capacity,
                    request.Location, request.StartDate, request.EndDate.Value, request.Category, organizer,
                    request.Language, request.MinAge, request.MeetingPoint)
                : Tour.Create(request.Title, request.Description, request.Price, request.Capacity,
                    request.Location, request.StartDate, request.Category, organizer,
                    request.Language, request.MinAge, request.MeetingPoint);

            if (request.ImageURLs != null && request.ImageURLs.Any())
            {
                newTour.ImageURLs.AddRange(request.ImageURLs);
            }

            await _tourRepository.AddAsync(newTour);
            await _unitOfWork.SaveChangesAsync();

            return newTour.Id;
        }
    }
}

