using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public enum Category
    {
        Cultural, Historical, Adventure, Sea, Food, Nature
    }

    public class Tour : BaseEntity
    {
        #region 1. Temel Bilgiler
        public string Title { get; private set; }
        public string Description { get; private set; }
        public Category? Category { get; private set; }
        public string Location { get; private set; }
        public string? MeetingPoint { get; private set; }
        #endregion

        #region 2. Zaman ve Süre
        public DateTime StartDate { get; private set; }
        public DateTime? EndDate { get; private set; }
        public TimeSpan? Duration { get; private set; }
        #endregion

        #region 3. Fiyat ve Kapasite
        public decimal Price { get; private set; }
        public decimal? DiscountedPrice { get; private set; }
        public string Currency { get; private set; }
        public int Capacity { get; private set; }
        public int BookedCount { get; private set; }
        #endregion

        #region 4. Ekstra Detaylar
        public string? Language { get; private set; }
        public int? MinAge { get; private set; }
        #endregion

        #region 5. Durumlar ve İstatistikler (Flags & Stats)
        public bool IsActive { get; private set; } = true;
        public bool IsInstantBooking { get; private set; }
        public bool IsFeatured { get; private set; }
        public int ViewCount { get; private set; }
        public double AverageRating { get; private set; }
        public int TotalReviews { get; private set; }

        public uint Version { get; private set; }

        public void AddComment(int starRating)
        {
            double totalScore = AverageRating * TotalReviews;
            TotalReviews++;
            AverageRating = Math.Round((totalScore + starRating) / TotalReviews, 2);
        }

        public void RemoveComment(int starRating)
        {
            if (TotalReviews > 1)
            {
                double totalScore = AverageRating * TotalReviews;
                TotalReviews--;
                AverageRating = Math.Round((totalScore - starRating) / TotalReviews, 2);
            }
            else
            {
                TotalReviews = 0;
                AverageRating = 0;
            }
        }
        #endregion

        #region 6. İlişkiler ve Koleksiyonlar (Navigation Properties)
        public Guid MainOrganizerId { get; private set; }
        public Organizer MainOrganizer { get; private set; }

        public List<string> ImageURLs { get; private set; } = new();
        public List<string> VideoURLs { get; private set; } = new();
        public List<Customer> UsersLikes { get; private set; } = new();
        public List<Organizer> CoOrganizers { get; private set; } = new();
        public List<Reservation> Reservations { get; private set; } = new();
        public List<Comment> Comments { get; private set; } = new();
        #endregion

        // EF Core için boş constructor
        private Tour() { }

        // Tek ve Kapsamlı Private Constructor
        private Tour(string title, string description, decimal price, int capacity, string location,
            DateTime startDate, Organizer organizer, DateTime? endDate = null, Category? category = null,
            TimeSpan? duration = null, string? language = null, int? minAge = null,
            string? meetingPoint = null, bool isInstantBooking = false, string currency = "TRY")
        {
            Title = title;
            Description = description;
            Price = price;
            Capacity = capacity;
            Location = location;
            StartDate = startDate;
            MainOrganizer = organizer;
            MainOrganizerId = organizer.Id;

            // Opsiyonel / Yeni Eklenen Alanlar
            EndDate = endDate;
            Category = category;
            Duration = duration;
            Language = language;
            MinAge = minAge;
            MeetingPoint = meetingPoint;
            IsInstantBooking = isInstantBooking;
            Currency = currency;

            BookedCount = 0;
        }

        #region Factory Metotları
        public static Tour Create(string title, string description, decimal price, int capacity,
            string location, DateTime startDate, Category? category, Organizer organizer,
            string? language = null, int? minAge = null, string? meetingPoint = null)
        {
            return new Tour(title, description, price, capacity, location, startDate, organizer,
                category: category, language: language, minAge: minAge, meetingPoint: meetingPoint);
        }

        public static Tour CreateWithEndDate(string title, string description, decimal price, int capacity,
            string location, DateTime startDate, DateTime endDate, Category? category, Organizer organizer,
            string? language = null, int? minAge = null, string? meetingPoint = null)
        {
            return new Tour(title, description, price, capacity, location, startDate, organizer,
                endDate: endDate, category: category, language: language, minAge: minAge, meetingPoint: meetingPoint);
        }
        #endregion

        #region İş Kuralları (Domain Logic)
        public void UpdateDetails(string title, string description, string location,
            decimal price, int capacity, DateTime startDate, DateTime? endDate,
            bool isActive, Category? category,
            string? language = null, int? minAge = null, string? meetingPoint = null,
            bool isInstantBooking = false, string currency = "TRY")
        {
            Title = title;
            Description = description;
            Location = location;
            Price = price;
            Capacity = capacity;
            StartDate = startDate;
            EndDate = endDate;
            IsActive = isActive;
            Category = category;
            Language = language;
            MinAge = minAge;
            MeetingPoint = meetingPoint;
            IsInstantBooking = isInstantBooking;
            Currency = currency;
            UpdatedDate = DateTime.UtcNow;
        }

        public void SoftDelete()
        {
            IsDeleted = true;
            IsActive = false;
            UpdatedDate = DateTime.UtcNow;
        }

        public bool HasCapacityFor(int count) => (BookedCount + count) <= Capacity;

        public void AddReservation(int count)
        {
            if (!HasCapacityFor(count))
                throw new Exception("Tamamen dolu. Yeterli kapasite yok.");

            BookedCount += count;
        }

        public void RemoveReservation(int count)
        {
            if (count <= 0)
                throw new ArgumentOutOfRangeException(nameof(count), "Sayı pozitif olmalıdır.");

            if (count > BookedCount)
                throw new InvalidOperationException("Mevcut rezervasyondan daha fazlası silinemez.");

            BookedCount -= count;
        }
        #endregion
    }
}