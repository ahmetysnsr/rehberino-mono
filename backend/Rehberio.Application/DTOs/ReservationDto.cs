using System;

namespace Rehberio.Application.DTOs
{
    public class ReservationDto
    {
        public Guid Id { get; set; }
        public Guid CustomerId { get; set; }
        public CustomerDto? Customer { get; set; }
        public Guid TourId { get; set; }
        public TourDto? Tour { get; set; }
        public int Status { get; set; }
        public int NumberOfParticipants { get; set; }
        public DateTime CreatedDate { get; set; }
    }
}
