using MediatR;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Features.Tours.Commands.CreateTour
{
    public record CreateTourCommand(
        string Title,
        string Description,
        decimal Price,
        int Capacity,
        string Location,
        DateTime StartDate,
        DateTime? EndDate,
        Guid OrganizerId,
        Category? Category,
        // Yeni Eklenen Alanlar (hepsi opsiyonel — mevcut API çağrıları bozulmaz)
        string? Language = null,
        int? MinAge = null,
        string? MeetingPoint = null,
        bool IsInstantBooking = false,
        string Currency = "TRY",
        List<string>? ImageURLs = null) : IRequest<Guid>;
}
