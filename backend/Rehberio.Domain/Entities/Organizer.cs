using System;
using System.Collections.Generic;

namespace Rehberio.Domain.Entities
{
    public class Organizer : User
    {
        protected Organizer(string name, string? email, string? phoneNumber, string hashedPassword, string? bio)
            : base(name, email, phoneNumber, hashedPassword)
        {
            Bio = bio;
        }
        public string? Bio { get; private set; }
        public string? CompanyName { get; private set; } = null;
        public List<Language> Languages { get; private set; } = new List<Language>();

        public void AddLanguage(Language language)
        {
            if (language != null && !Languages.Contains(language))
            {
                Languages.Add(language);
            }
        }
        public void ClearLanguages()
        {
            Languages.Clear();
        }
        public bool IsVerified { get; private set; }
        public double AverageRating { get; private set; }
        public List<Tour> Tours { get; private set; } = new List<Tour>();

        public void UpdateDetails(string name, string? email, string? phoneNumber, string hashedPassword, string? bio)
        {
            UpdateContactInfo(name, email, phoneNumber);
            UpdatePassword(hashedPassword);
            Bio = bio;
            UpdatedDate = DateTime.UtcNow;
        }
    }
}
