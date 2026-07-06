using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public enum ReservationStatus { Pending, Confirmed, Cancelled }
    public class Reservation : BaseEntity
    {
        private Reservation() { } // EF Core requires a parameterless constructor

        private Reservation(Customer customer, Tour tour, int numberOfParticipants)
        {
            Customer = customer;
            Tour = tour;
            CustomerId = customer.Id;
            TourId = tour.Id;
            NumberOfParticipants = numberOfParticipants;
        }
        public Customer Customer { get; private set; }
        public Guid CustomerId { get; private set; }
        public Tour Tour { get; private set; }
        public Guid TourId { get; private set; }

        public ReservationStatus Status { get; private set; } = ReservationStatus.Pending;
        public int NumberOfParticipants { get; private set; } = 1;

        public static Reservation CreateReservation(Customer customer, Tour tour, int numberOfParticipants = 1)
        {
            return new Reservation(customer, tour, numberOfParticipants);
        }

        public void Confirm() => Status = ReservationStatus.Confirmed;
        public void Cancel() => Status = ReservationStatus.Cancelled;
    }
}
