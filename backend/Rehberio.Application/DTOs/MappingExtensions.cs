using System;
using System.Collections.Generic;
using System.Linq;
using Rehberio.Domain.Entities;

namespace Rehberio.Application.DTOs
{
    public static class MappingExtensions
    {
        public static LanguageDto ToDto(this Language language)
        {
            if (language == null) return null!;
            return new LanguageDto(language.Id, language.Name, language.NativeName, language.Code);
        }

        public static CustomerDto ToDto(this Customer customer)
        {
            if (customer == null) return null!;
            return new CustomerDto
            {
                Id = customer.Id,
                Name = customer.Name,
                Email = customer.Email,
                PhoneNumber = customer.PhoneNumber,
                ProfilePictureUrl = customer.ProfilePictureUrl
            };
        }

        public static OrganizerDto ToDto(this Organizer organizer)
        {
            if (organizer == null) return null!;
            return new OrganizerDto
            {
                Id = organizer.Id,
                Name = organizer.Name,
                Email = organizer.Email,
                PhoneNumber = organizer.PhoneNumber,
                ProfilePictureUrl = organizer.ProfilePictureUrl,
                Bio = organizer.Bio,
                CompanyName = organizer.CompanyName,
                AverageRating = organizer.AverageRating,
                IsVerified = organizer.IsVerified,
                Languages = organizer.Languages?.Select(l => l.ToDto()).ToList() ?? new List<LanguageDto>()
            };
        }

        public static TourDto ToDto(this Tour tour)
        {
            if (tour == null) return null!;
            return new TourDto
            {
                Id = tour.Id,
                Title = tour.Title,
                Location = tour.Location,
                Price = tour.Price,
                DiscountedPrice = tour.DiscountedPrice,
                Capacity = tour.Capacity,
                BookedCount = tour.BookedCount,
                Description = tour.Description,
                StartDate = tour.StartDate,
                EndDate = tour.EndDate,
                ImageURLs = tour.ImageURLs ?? new List<string>(),
                Category = (int?)tour.Category,
                ViewCount = tour.ViewCount,
                AverageRating = tour.AverageRating,
                TotalReviews = tour.TotalReviews,
                MainOrganizer = tour.MainOrganizer?.ToDto()
            };
        }

        public static ReservationDto ToDto(this Reservation reservation)
        {
            if (reservation == null) return null!;
            return new ReservationDto
            {
                Id = reservation.Id,
                CustomerId = reservation.CustomerId,
                Customer = reservation.Customer?.ToDto(),
                TourId = reservation.TourId,
                Tour = reservation.Tour?.ToDto(),
                Status = (int)reservation.Status,
                NumberOfParticipants = reservation.NumberOfParticipants,
                CreatedDate = reservation.CreatedDate
            };
        }

        public static NotificationDto ToDto(this Notification notification)
        {
            if (notification == null) return null!;
            return new NotificationDto
            {
                Id = notification.Id,
                Message = notification.Message,
                Type = notification.Type,
                ToId = notification.ToId,
                IsRead = notification.IsRead,
                CreatedDate = notification.CreatedDate
            };
        }
    }
}
