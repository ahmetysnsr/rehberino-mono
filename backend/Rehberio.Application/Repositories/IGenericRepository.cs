using Rehberio.Domain.Entities;
using Rehberio.Application.Models;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Repositories
{
    public interface IGenericRepository<T> where T : BaseEntity
    {
        Task<T?> GetById(Guid id);
        Task<IEnumerable<T>> GetAllAsync();
        Task<PagedResult<T>> GetPagedAsync(int pageNumber, int pageSize);
        Task AddAsync(T entity);
        void Update(T entity);
        void Delete(T entity);
    }
}
