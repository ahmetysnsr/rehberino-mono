using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public class TourGuide : Organizer
    {
        private TourGuide(string name, string? email, string? phoneNumber, string hashedPassword, string? bio)
            : base(name, email, phoneNumber, hashedPassword, bio) { }

        public static TourGuide Create(string name, string? email, string? phoneNumber, string hashedPassword, string? bio)
        {
            return new TourGuide(name, email, phoneNumber, hashedPassword, bio);
        }
    }
}
