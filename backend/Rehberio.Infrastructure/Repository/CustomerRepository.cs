using Rehberio.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using Rehberio.Application.Repositories;

namespace Rehberio.Infrastructure.Repository
{
    public class CustomerRepository : GenericRepository<Customer>, ICustomerRepository
    {
        public CustomerRepository(RehberioDbContext context) : base(context)
        {
        }

        public async Task<Customer?> GetCustomerByReservation(Reservation reservation)
        {
            return await _dbSet.FirstOrDefaultAsync(c => c.Id == reservation.CustomerId);
        }

        public async Task<IEnumerable<Customer>> GetCustomersByTourAsync(Tour tour)
        {
            return await _context.Reservations
                .Where(r => r.TourId == tour.Id)
                .Select(r => r.Customer)
                .Distinct()
                .ToListAsync();
        }

        public async Task<Customer?> GetCustomerWithWishlistAsync(Guid customerId)
        {
            return await _dbSet
                .Include(c => c.Wishlist) // The name is Wishlist in Customer entity
                .FirstOrDefaultAsync(c => c.Id == customerId);
        }
    }
}
