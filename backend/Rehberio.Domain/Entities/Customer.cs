using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public class Customer : User
    {
        private Customer(string name, string? email, string? phoneNumber, string hashedPassword) : base(name, email, phoneNumber, hashedPassword) { }
         
        // EF Core Navigation Properties configuration:
        // By adding [NotMapped] or ignoring them in DbContext we prevent Entity Framework from trying to map them automatically. 
        // For actual database mapping, just one Navigation property (e.g., `public List<Reservation> Reservations { get; }`) is typically cleaner
        public List<Reservation> ActiveReservations { get; private set; } = new List<Reservation>();
        public List<Reservation> PastReservations { get; private set; } = new List<Reservation>();
        public List<Tour> Wishlist { get; private set; } = new List<Tour>();
        public List<Comment> Comments { get; private set; } = new List<Comment>();
        public DateTime? BirthDate { get; private set; }
        public string? PreferredLanguage { get; private set; }
        public string? Country { get; private set; }

        public static Customer Create(string name, string? email, string? phoneNumber, string hashedPassword)
        {
            return new Customer(name, email, phoneNumber, hashedPassword);
        }

        public void UpdateDetails(string name, string? email, string? phoneNumber)
        {
            UpdateContactInfo(name, email, phoneNumber);
        }

        public void AddLikedTour(Tour tour)
        {
            if (!Wishlist.Contains(tour))
            {
                Wishlist.Add(tour);
                tour.UsersLikes.Add(this);
            }
        }

        public void RemoveLikedTour(Tour tour)
        {
            if (Wishlist.Contains(tour))
            {
                Wishlist.Remove(tour);
                tour.UsersLikes.Remove(this);
            }
        }
    }
}
