using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Repositories
{
    public interface ICustomerRepository : IGenericRepository<Customer>
    {
        Task<IEnumerable<Customer>> GetCustomersByTourAsync(Tour tour);
        Task<Customer?> GetCustomerByReservation(Reservation reservation);
        Task<Customer?> GetCustomerWithWishlistAsync(Guid customerId);
    }
}
