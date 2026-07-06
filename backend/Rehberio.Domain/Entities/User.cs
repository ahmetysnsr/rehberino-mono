using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Domain.Entities
{
    public class User : BaseEntity
    {
        protected User() { }

        protected User(string name, string? email, string? phoneNumber, string hashedPassword)
        {
            if (string.IsNullOrWhiteSpace(email) && string.IsNullOrWhiteSpace(phoneNumber))
                throw new ArgumentException("Either email or phone number must be provided.");

            Name = name;
            Email = email;
            PhoneNumber = phoneNumber;
            HashedPassword = hashedPassword;
        }

        protected void UpdateContactInfo(string name, string? email, string? phoneNumber)
        {
            if (string.IsNullOrWhiteSpace(email) && string.IsNullOrWhiteSpace(phoneNumber))
                throw new ArgumentException("Either email or phone number must be provided.");

            Name = name;
            Email = email;
            PhoneNumber = phoneNumber;
        }

        public void UpdatePassword(string hashedPassword)
        {
            HashedPassword = hashedPassword;
        }

        public void UpdateProfilePicture(string? url)
        {
            ProfilePictureUrl = url;
            UpdatedDate = DateTime.UtcNow;
        }

        public string Name { get; private set; }
        public string? Email { get; private set; }
        public string? PhoneNumber { get; private set; }
        public string? ProfilePictureUrl { get; private set; } = null;
        public string? OfficialIDNumber { get; private set; } = null;
        public bool IsEmailVerified { get; set; } = false;
        public string? EmailVerificationCode { get; set; }
        public DateTime? EmailCodeExpiration { get; set; }
        public bool IsPhoneVerified { get; set; } = false;
        public string? PhoneVerificationCode { get; set; }
        public DateTime? PhoneCodeExpiration { get; set; }
        public string HashedPassword {  get; private set; }
    }
}
