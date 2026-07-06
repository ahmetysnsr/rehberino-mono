using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Rehberio.Application.Repositories
{
    public interface ILanguageRepository : IGenericRepository<Language>
    {
        Task<List<Language>> GetLanguagesByIdsAsync(List<Guid> ids);
        Task<List<Language>> GetAllLanguagesAsync();
    }
}
