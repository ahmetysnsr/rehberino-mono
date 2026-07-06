using MediatR;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Tours.Commands.UpdateTour
{
    public class UpdateTourCommandHandler : IRequestHandler<UpdateTourCommand, bool>
    {
        private readonly ITourRepository _tourRepository;
        private readonly IUnitOfWork _unitOfWork;

        public UpdateTourCommandHandler(ITourRepository tourRepository, IUnitOfWork unitOfWork)
        {
            _tourRepository = tourRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(UpdateTourCommand request, CancellationToken cancellationToken)
        {
            var tourToUpdate = await _tourRepository.GetById(request.Id);
            if (tourToUpdate == null)
                throw new Exception("The tour cannot be founded");
            else if (tourToUpdate.MainOrganizerId != request.OrganizerId)
                throw new UnauthorizedAccessException("You don't have authorize to make this happen");

            tourToUpdate.UpdateDetails(
                request.Title, request.Description, request.Location,
                request.Price, request.Capacity, request.StartDate,
                request.EndDate, request.IsActive, request.Category,
                request.Language, request.MinAge, request.MeetingPoint,
                request.IsInstantBooking, request.Currency);
            _tourRepository.Update(tourToUpdate);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

    }
}
