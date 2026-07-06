using Microsoft.Extensions.Configuration;
using Rehberio.Application.Services;
using System;
using System.Collections.Generic;
using System.Text;
using Twilio;
using Twilio.Rest.Api.V2010.Account;
using Twilio.Types;

namespace Rehberio.Infrastructure.Services
{
    public class SmsService : ISmsService
    {
        private readonly string _fromPhoneNumber;

        // Ayarları appsettings.json'dan okumak için IConfiguration enjekte ediyoruz
        public SmsService(IConfiguration configuration)
        {
            var accountSid = configuration["Twilio:AccountSid"];
            var authToken = configuration["Twilio:AuthToken"];
            _fromPhoneNumber = configuration["Twilio:FromPhoneNumber"];

            // Twilio istemcisini servis ayağa kalkarken 1 kez başlatmak yeterlidir
            TwilioClient.Init(accountSid, authToken);
        }

        public async Task SendSms(string message, string to)
        {
            try
            {
                // Parametreden gelen 'message' ve 'to' değerlerini buraya bağlıyoruz
                MessageResource messageResource = await MessageResource.CreateAsync(
                    body: message,
                    from: new PhoneNumber(_fromPhoneNumber),
                    to: new PhoneNumber(to)
                );

                // İsteğe bağlı: Gönderim durumunu loglayabilirsin
                Console.WriteLine($"SMS Durumu: {messageResource.Status}, SID: {messageResource.Sid}");
            }
            catch (Exception ex)
            {
                // SMS gönderimi sırasında bir hata olursa uygulamanın çökmesini engelliyoruz
                Console.WriteLine($"Twilio SMS gönderim hatası: {ex.Message}");
                throw;
            }
        }
    }
}
