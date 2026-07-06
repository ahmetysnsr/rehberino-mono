using Microsoft.EntityFrameworkCore;
using Rehberio.Application.Features.Tours.Queries.GetToursByFilter;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Infrastructure.Repository
{
    public class TourRepository : GenericRepository<Tour> ,ITourRepository
    {
        public TourRepository(RehberioDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Tour>> GetToursByOrganizerAsync(Guid organizerId)
        {
            return await _context.Tours
                .Include(t => t.MainOrganizer)
                .Where(t => t.MainOrganizerId == organizerId && !t.IsDeleted)
                .ToListAsync();
        }

        public override async Task<IEnumerable<Tour>> GetAllAsync()
        {
            return await _context.Tours
                .Include(t => t.MainOrganizer)
                .Where(t => !t.IsDeleted)
                .ToListAsync();
        }

        public async Task<(List<Tour> Items, int TotalCount)> GetToursByFilterAsync(GetToursByFilterQuery filter, CancellationToken cancellationToken = default)
        {
            // 1. Temel sorguyu başlat (Henüz DB'ye gitmez)
            var query = _context.Tours
                .Include(t => t.MainOrganizer)
                .AsQueryable();

            // 2. Kategori Filtresi
            if (filter.Category.HasValue)
            {
                query = query.Where(t => t.Category == filter.Category.Value);
            }

            // 3. Metin (Arama) Filtresi - Hem başlık hem açıklamada arar
            if (!string.IsNullOrWhiteSpace(filter.Text))
            {
                var searchText = filter.Text.ToLower();
                query = query.Where(t =>
                    t.Title.ToLower().Contains(searchText) ||
                    t.Description.ToLower().Contains(searchText));
            }

            // 4. Lokasyon Filtresi
            if (!string.IsNullOrWhiteSpace(filter.Location))
            {
                var locationText = filter.Location.ToLower();
                query = query.Where(t => t.Location.ToLower().Contains(locationText));
            }

            // 5. Fiyat Filtreleri
            if (filter.MinPrice.HasValue)
            {
                query = query.Where(t => t.Price >= filter.MinPrice.Value);
            }

            if (filter.MaxPrice.HasValue && filter.MaxPrice.Value > 0)
            {
                query = query.Where(t => t.Price <= filter.MaxPrice.Value);
            }

            // 6. Tarih Filtreleri
            if (filter.StartDate.HasValue)
            {
                query = query.Where(t => t.StartDate >= filter.StartDate.Value);
            }

            if (filter.EndDate.HasValue)
            {
                query = query.Where(t => t.StartDate <= filter.EndDate.Value);
            }

            // 7. Yıldız/Puan Filtresi (Doğrudan Tour tablosu üzerinden hızlı sorgu)
            if (filter.MinRating.HasValue && filter.MinRating.Value > 0)
            {
                query = query.Where(t => t.AverageRating >= (double)filter.MinRating.Value);
            }

            if (filter.MainOrganizerId.HasValue && filter.MainOrganizerId.Value != Guid.Empty)
            {
                query = query.Where(t => t.MainOrganizerId == filter.MainOrganizerId.Value);
            }

            var totalCount = await query.CountAsync(cancellationToken);
            var items = await query
                    .Skip((filter.PageNumber - 1) * filter.PageSize)
                    .Take(filter.PageSize)
                    .ToListAsync(cancellationToken);

            return (items, totalCount);
        }

        public async Task<Tour?> GetTourByIdWithDetailsAsync(Guid id)
        {
            return await _context.Tours
                .Include(t => t.MainOrganizer)
                .FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted);
        }
    }
}
