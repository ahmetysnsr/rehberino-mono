using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public class TourCompany : Organizer
    {
        private TourCompany(string name, string? email, string? phoneNumber, string hashedPassword, string? bio) 
            : base(name, email, phoneNumber, hashedPassword, bio)
        {
        }

        public static TourCompany Create(string name, string? email, string? phoneNumber, string hashedPassword, string? bio)
        {
            return new TourCompany(name, email, phoneNumber, hashedPassword, bio);
        }
    }
}
