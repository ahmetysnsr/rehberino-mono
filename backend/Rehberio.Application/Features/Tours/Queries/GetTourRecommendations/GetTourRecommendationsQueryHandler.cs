using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System;

namespace Rehberio.Application.Features.Tours.Queries.GetTourRecommendations
{
    public class GetTourRecommendationsQueryHandler : IRequestHandler<GetTourRecommendationsQuery, List<TourRecommendationSectionDto>>
    {
        private readonly ITourRepository _tourRepository;
        private readonly IReservationRepository _reservationRepository;

        public GetTourRecommendationsQueryHandler(ITourRepository tourRepository, IReservationRepository reservationRepository)
        {
            _tourRepository = tourRepository;
            _reservationRepository = reservationRepository;
        }

        public async Task<List<TourRecommendationSectionDto>> Handle(GetTourRecommendationsQuery request, CancellationToken cancellationToken)
        {
            var tours = await _tourRepository.GetAllAsync();
            var activeTours = tours.Where(t => t.IsActive && !t.IsDeleted).ToList();

            // Filter out tours already booked/joined by the user
            if (request.UserId.HasValue && request.UserId.Value != Guid.Empty)
            {
                var reservations = await _reservationRepository.GetReservationsByCustomerAsync(request.UserId.Value);
                var bookedTourIds = reservations
                    .Where(r => r.Status != ReservationStatus.Cancelled)
                    .Select(r => r.TourId)
                    .ToHashSet();

                activeTours = activeTours.Where(t => !bookedTourIds.Contains(t.Id)).ToList();
            }

            var sections = new List<TourRecommendationSectionDto>();

            // 1. Popüler Turlar (BookedCount veya ViewCount'a göre)
            var popularTours = activeTours.OrderByDescending(t => t.BookedCount)
                                          .ThenByDescending(t => t.ViewCount)
                                          .Take(6).ToList();
            if (popularTours.Any())
            {
                sections.Add(new TourRecommendationSectionDto
                {
                    Title = "Yakınınızdaki Turlar: Popüler",
                    ActionLabel = "Tümünü Gör",
                    Tours = popularTours.Select(t => t.ToDto()).ToList()
                });
            }

            // 2. Fırsat Turları (İndirimli Turlar veya Fiyatı düşük olanlar)
            var dealTours = activeTours.Where(t => t.DiscountedPrice.HasValue && t.DiscountedPrice < t.Price)
                                       .OrderBy(t => t.DiscountedPrice)
                                       .Take(6).ToList();
            
            if (!dealTours.Any())
            {
                // İndirimli tur yoksa, en ucuz olanları getir
                dealTours = activeTours.OrderBy(t => t.Price).Take(6).ToList();
            }

            if (dealTours.Any())
            {
                sections.Add(new TourRecommendationSectionDto
                {
                    Title = "Fırsat Turları: Avantajlı Seçenekler",
                    ActionLabel = "Fırsatları İncele",
                    Tours = dealTours.Select(t => t.ToDto()).ToList()
                });
            }

            // 3. Yaklaşan Turlar (Son Dakika)
            var upcomingTours = activeTours.Where(t => t.StartDate > DateTime.UtcNow)
                                           .OrderBy(t => t.StartDate)
                                           .Take(6).ToList();
            if (upcomingTours.Any())
            {
                sections.Add(new TourRecommendationSectionDto
                {
                    Title = "Son Dakika: Yaklaşan Turlar",
                    ActionLabel = "Tümünü Gör",
                    Tours = upcomingTours.Select(t => t.ToDto()).ToList()
                });
            }

            return sections;
        }
    }
}
