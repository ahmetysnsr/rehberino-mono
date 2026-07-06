using Rehberio.Application.Repositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Infrastructure.Repository
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly RehberioDbContext _context;

        public UnitOfWork(RehberioDbContext context)
        {
            _context = context;
        }

        public async Task<int> SaveChangesAsync()
        {
            try
            {
                return await _context.SaveChangesAsync();
            }
            catch (Microsoft.EntityFrameworkCore.DbUpdateConcurrencyException ex)
            {
                throw new Rehberio.Application.Exceptions.ConcurrencyConflictException(
                    "İşlem sırasında bir çakışma oluştu. Veri başka bir kullanıcı tarafından değiştirilmiş olabilir. Lütfen sayfayı yenileyip tekrar deneyin.", ex);
            }
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}
