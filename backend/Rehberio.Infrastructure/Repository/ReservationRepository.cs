using Microsoft.EntityFrameworkCore;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Infrastructure.Repository
{
    public class ReservationRepository : GenericRepository<Reservation>, IReservationRepository
    {
        public ReservationRepository(RehberioDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Reservation>> GetReservationsByTourAsync(Tour tour)
        {
            return await _context.Reservations
                                 .Include(r => r.Customer)
                                 .Where(r => r.TourId == tour.Id)
                                 .ToListAsync();
        }

        public async Task<Rehberio.Application.Models.PagedResult<Reservation>> GetPagedReservationsByTourAsync(Tour tour, int pageNumber, int pageSize)
        {
            var query = _context.Reservations
                                .Include(r => r.Customer)
                                .Where(r => r.TourId == tour.Id);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((pageNumber - 1) * pageSize).Take(pageSize).ToListAsync();

            return new Rehberio.Application.Models.PagedResult<Reservation>(items, totalCount, pageNumber, pageSize);
        }

        public async Task<bool> HasActiveReservationAsync(Guid customerId, Guid tourId)
        {
            return await _dbSet.AnyAsync(r => 
                r.CustomerId == customerId && 
                r.TourId == tourId && 
                r.Status != ReservationStatus.Cancelled);
        }

        public async Task<IEnumerable<Reservation>> GetReservationsByCustomerAsync(Guid customerId)
        {
            return await _context.Reservations
                                 .Include(r => r.Tour)
                                 .Where(r => r.CustomerId == customerId)
                                 .OrderByDescending(r => r.CreatedDate)
                                 .ToListAsync();
        }

        public async Task<Rehberio.Application.Models.PagedResult<Reservation>> GetPagedReservationsByCustomerAsync(Guid customerId, int pageNumber, int pageSize)
        {
            var query = _context.Reservations
                                .Include(r => r.Tour)
                                .Where(r => r.CustomerId == customerId)
                                .OrderByDescending(r => r.CreatedDate);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((pageNumber - 1) * pageSize).Take(pageSize).ToListAsync();

            return new Rehberio.Application.Models.PagedResult<Reservation>(items, totalCount, pageNumber, pageSize);
        }
    }
}
