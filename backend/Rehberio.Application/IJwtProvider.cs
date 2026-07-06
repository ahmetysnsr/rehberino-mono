using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application
{
    public interface IJwtProvider
    {
        string GenerateToken(User user);
    }
}
