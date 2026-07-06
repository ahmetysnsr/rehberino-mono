using Microsoft.EntityFrameworkCore;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;

namespace Rehberio.Infrastructure.Repository
{
    public class UserRepository : GenericRepository<User>, IUserRepository
    {
        public UserRepository(RehberioDbContext context) : base(context)
        {
        }

        public async Task<User?> GetByEmailOrPhoneAsync(string emailOrPhone)
        {
            if (string.IsNullOrWhiteSpace(emailOrPhone))
                return null;

            var input = emailOrPhone.Trim();
            var inputLower = input.ToLowerInvariant();

            // We store both email and phone in the same Users TPH table.
            // Keep matching logic simple and deterministic:
            // - email: case-insensitive
            // - phone: trimmed string exact match
            return await _context.Users
                .FirstOrDefaultAsync(u =>
                    (u.Email != null && u.Email.ToLower() == inputLower) ||
                    (u.PhoneNumber != null && u.PhoneNumber == input));
        }

        public async Task<bool> IsEmailInUseAsync(string email, Guid? excludeUserId = null)
        {
            if (string.IsNullOrWhiteSpace(email))
                return false;

            var normalized = email.Trim().ToLowerInvariant();

            return await _context.Users.AnyAsync(u =>
                u.Email != null &&
                u.Email.ToLower() == normalized &&
                (excludeUserId == null || u.Id != excludeUserId));
        }

        public async Task<bool> IsPhoneInUseAsync(string phoneNumber, Guid? excludeUserId = null)
        {
            if (string.IsNullOrWhiteSpace(phoneNumber))
                return false;

            var normalized = phoneNumber.Trim();

            return await _context.Users.AnyAsync(u =>
                u.PhoneNumber != null &&
                u.PhoneNumber == normalized &&
                (excludeUserId == null || u.Id != excludeUserId));
        }
    }
}
