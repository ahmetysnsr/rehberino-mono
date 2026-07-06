using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;

namespace Rehberio.Application.Repositories
{
    public interface IReservationRepository : IGenericRepository<Reservation>
    {
        Task<IEnumerable<Reservation>> GetReservationsByTourAsync(Tour tour);
        Task<Rehberio.Application.Models.PagedResult<Reservation>> GetPagedReservationsByTourAsync(Tour tour, int pageNumber, int pageSize);
        Task<IEnumerable<Reservation>> GetReservationsByCustomerAsync(Guid customerId);
        Task<Rehberio.Application.Models.PagedResult<Reservation>> GetPagedReservationsByCustomerAsync(Guid customerId, int pageNumber, int pageSize);
        Task<bool> HasActiveReservationAsync(Guid customerId, Guid tourId);
    }
}
