using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Application.Services
{
    public interface ISmsService
    {
        Task SendSms(string message, string to);
    }
}
