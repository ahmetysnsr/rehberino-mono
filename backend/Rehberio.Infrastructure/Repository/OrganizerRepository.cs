using Rehberio.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Reflection.Metadata.Ecma335;
using System.Text;
using System.Threading.Tasks;
using Rehberio.Application.Repositories;

namespace Rehberio.Infrastructure.Repository
{
    public class OrganizerRepository : GenericRepository<Organizer>, IOrganizerRepository
    {
        public OrganizerRepository(RehberioDbContext context) : base(context)
        {
        }

        public override async Task<IEnumerable<Organizer>> GetAllAsync()
        {
            return await _context.Set<Organizer>()
                .Include(o => o.Languages)
                .ToListAsync();
        }

        public override async Task<Organizer?> GetById(Guid id)
        {
            return await _context.Set<Organizer>()
                .Include(o => o.Languages)
                .FirstOrDefaultAsync(o => o.Id == id);
        }

        public async Task<IEnumerable<Organizer>> GetCoOrganizersByTour(Tour tour)
        {
            // Many-to-Many tablolarından veri çekmenin en temiz yolu SelectMany'dir.
            return await _context.Tours
                .Where(t => t.Id == tour.Id)
                .SelectMany(t => t.CoOrganizers) // Turun içindeki yardımcıları listeye yayar
                .OfType<Organizer>()             // Listeden sadece Organizer olanları filtreler
                .ToListAsync();
        }

        public async Task<Organizer?> GetOrganizerByTour(Tour tour)
        {
            // Elimizde zaten MainOrganizerId olduğu için doğrudan _dbSet içinde eşleştiriyoruz.
            return await _dbSet.FirstOrDefaultAsync(o => o.Id == tour.MainOrganizerId);
        }
    }
}
