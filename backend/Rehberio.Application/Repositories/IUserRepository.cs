using Rehberio.Domain.Entities;

namespace Rehberio.Application.Repositories
{
    public interface IUserRepository : IGenericRepository<User>
    {
        Task<User?> GetByEmailOrPhoneAsync(string emailOrPhone);

        Task<bool> IsEmailInUseAsync(string email, Guid? excludeUserId = null);
        Task<bool> IsPhoneInUseAsync(string phoneNumber, Guid? excludeUserId = null);
    }
}
