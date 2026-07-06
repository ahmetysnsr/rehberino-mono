using System.Collections.Generic;

namespace Rehberio.Application.DTOs
{
    public class TourRecommendationSectionDto
    {
        public string Title { get; set; } = string.Empty;
        public string ActionLabel { get; set; } = string.Empty;
        public List<TourDto> Tours { get; set; } = new List<TourDto>();
    }
}
