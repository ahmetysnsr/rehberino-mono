using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Infrastructure
{
    public class TourFilter
    {
        public Category? Category { get; set; }
        public string? Text { get; set; }
        public string? Location { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; } = 0;
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public decimal? MinRating { get; set; }
    }
}
