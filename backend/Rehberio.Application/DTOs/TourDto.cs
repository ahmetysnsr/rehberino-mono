using System;
using System.Collections.Generic;

namespace Rehberio.Application.DTOs
{
    public class TourDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal? DiscountedPrice { get; set; }
        public int Capacity { get; set; }
        public int BookedCount { get; set; }
        public string Description { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public List<string> ImageURLs { get; set; } = new List<string>();
        public int? Category { get; set; }
        public int ViewCount { get; set; }
        public double AverageRating { get; set; }
        public int TotalReviews { get; set; }
        public OrganizerDto? MainOrganizer { get; set; }
    }
}
