using MediatR;
using Rehberio.Application.DTOs;
using System;

namespace Rehberio.Application.Features.Tours.Queries.GetTourById
{
    public record GetTourByIdQuery(Guid Id) : IRequest<TourDto?>;
}
