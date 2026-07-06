using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public class Comment : BaseEntity
    {
        public string Content { get; set; }
        public int StarRating { get; set; }
        public Guid UserId { get; set; }
        public User UserEntity { get; set; }
        public Guid TourId { get; set; }
        public Tour TourEntity { get; set; }

        // EF Core için boş constructor
        private Comment() { }

        private Comment(string content, int starRating, User user, Tour tour)
        {
            if (starRating < 1 || starRating > 5)
                throw new ArgumentOutOfRangeException(nameof(starRating), "Star rating must be between 1 and 5.");
            Content = content;
            StarRating = starRating;
            UserEntity = user;
            TourEntity = tour;
            UserId = user.Id;
            TourId = tour.Id;
        }

        public static Comment Create(string content, int starRating, User user, Tour tour)
        {
            return new Comment(content, starRating, user, tour);
        }

        public void SoftDelete() => IsDeleted = true;
    }
}
