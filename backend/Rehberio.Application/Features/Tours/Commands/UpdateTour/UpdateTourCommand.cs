using MediatR;
using Rehberio.Domain.Entities;
using System;

namespace Rehberio.Application.Features.Tours.Commands.UpdateTour
{
    public record UpdateTourCommand(
        Guid Id,
        string Title,
        string Description,
        string Location,
        decimal Price,
        int Capacity,
        DateTime StartDate,
        DateTime? EndDate,
        bool IsActive,
        Category? Category,
        // Yeni Eklenen Alanlar
        string? Language = null,
        int? MinAge = null,
        string? MeetingPoint = null,
        bool IsInstantBooking = false,
        string Currency = "TRY") : IRequest<bool>
    {
        public Guid OrganizerId { get; set; }
    }
}

