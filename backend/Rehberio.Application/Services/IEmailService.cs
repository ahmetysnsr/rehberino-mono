namespace Rehberio.Application.Services;

public interface IEmailService
{
    Task SendEmailAsync(string toEmail, string subject, string body);

    Task SendVerificationEmailAsync(string toEmail, string verificationCode);

}