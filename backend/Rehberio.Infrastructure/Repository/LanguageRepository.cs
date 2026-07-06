using Microsoft.EntityFrameworkCore;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Rehberio.Infrastructure.Repository
{
    public class LanguageRepository : GenericRepository<Language>, ILanguageRepository
    {
        public LanguageRepository(RehberioDbContext context) : base(context)
        {
        }

        public async Task<List<Language>> GetAllLanguagesAsync()
        {
            return await _dbSet.ToListAsync();
        }

        public async Task<List<Language>> GetLanguagesByIdsAsync(List<Guid> ids)
        {
            return await _dbSet.Where(l => ids.Contains(l.Id)).ToListAsync();
        }
    }
}
