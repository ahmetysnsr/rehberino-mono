using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Repositories
{
    public interface IUnitOfWork : IDisposable
    {
        Task<int> SaveChangesAsync();
    }
}
