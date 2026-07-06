using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Models;
using Rehberio.Domain.Entities;
using System;

namespace Rehberio.Application.Features.Tours.Queries.GetToursByFilter
{
    public record GetToursByFilterQuery() : IRequest<PagedResult<TourDto>>
    {
        public Category? Category { get; set; }
        public string? Text { get; set; }
        public string? Location { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public decimal? MinRating { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public Guid? MainOrganizerId { get; set; }
    }
}
