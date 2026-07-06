using Microsoft.AspNetCore.Mvc;
using Rehberio.Application.Services;

namespace Rehberio.API.Controllers
{
    [Route("api/emails")]
    [ApiController]
    public class EmailController : ControllerBase
    {
        private readonly IEmailService _emailService;

        public EmailController(IEmailService emailService)
        {
            _emailService = emailService;
        }

        [HttpPost("test-send")]
        public async Task<IActionResult> TestEmail([FromQuery] string? toEmail)
        {
            try
            {
                string target = string.IsNullOrWhiteSpace(toEmail) ? "ahmetysnsr@gmail.com" : toEmail;
                await _emailService.SendEmailAsync(
                    toEmail: target,
                    subject: "Rehberio Test Maili 🚀",
                    body: $"<h1>Tebrikler!</h1><p>{target} için mail gönderim testi başarılı.</p>"
                );

                return Ok($"Test maili {target} adresine başarıyla gönderildi!");
            }
            catch (Exception ex)
            {
                return BadRequest($"Mail gönderim hatası: {ex.Message}");
            }
        }
    }
}