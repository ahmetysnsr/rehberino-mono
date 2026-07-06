using System;
using System.Collections.Generic;

namespace Rehberio.Application.DTOs
{
    public class OrganizerDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? ProfilePictureUrl { get; set; }
        public string? Bio { get; set; }
        public string? CompanyName { get; set; }
        public double AverageRating { get; set; }
        public bool IsVerified { get; set; }
        public List<LanguageDto> Languages { get; set; } = new List<LanguageDto>();
    }
}
