using MailKit.Net.Smtp;
using MimeKit;
using Microsoft.Extensions.Options;
using Rehberio.Application.Models;
using Rehberio.Application.Services;

namespace Rehberio.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly EmailSettings _emailSettings;

    public EmailService(IOptions<EmailSettings> emailSettings)
    {
        _emailSettings = emailSettings.Value;
    }

    public async Task SendEmailAsync(string toEmail, string subject, string body)
    {
        var email = new MimeMessage();
        email.From.Add(new MailboxAddress(_emailSettings.SenderName, _emailSettings.SenderEmail));
        email.To.Add(MailboxAddress.Parse(toEmail));
        email.Subject = subject;
        email.Body = new TextPart("html") { Text = body };

        using var smtp = new SmtpClient();
        await smtp.ConnectAsync(_emailSettings.SmtpServer, _emailSettings.Port, MailKit.Security.SecureSocketOptions.StartTls);
        await smtp.AuthenticateAsync(_emailSettings.Username, _emailSettings.Password);
        await smtp.SendAsync(email);
        await smtp.DisconnectAsync(true);
    }

    public async Task SendVerificationEmailAsync(string toEmail, string verificationCode)
    {
        var subject = $"Email Doğrulama: {verificationCode}";
        var body = $"<p>Doğrulama kodunuz: {verificationCode}</p>";
        await SendEmailAsync(toEmail, subject, body);
    }
}