using MediatR;
using Rehberio.Application.DTOs;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Tours.Queries.GetTourRecommendations
{
    public class GetTourRecommendationsQuery : IRequest<List<TourRecommendationSectionDto>>
    {
        public Guid? UserId { get; }

        public GetTourRecommendationsQuery(Guid? userId = null)
        {
            UserId = userId;
        }
    }
}
