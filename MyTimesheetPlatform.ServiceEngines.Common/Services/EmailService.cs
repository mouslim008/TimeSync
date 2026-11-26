using MailKit.Net.Smtp;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using MimeKit;
using MyTimesheetPlatform.Common.Resources;

namespace MyTimesheetPlatform.ServiceEngines.Common.Services;

public class SmtpSettings
{
    public const string SectionName = "SmtpSettings";
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; }
    public string SenderName { get; set; } = string.Empty;
    public string SenderEmail { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public bool EnableSsl { get; set; }
}

public interface IEmailService
{
    Task SendAsync(string to, string subject, string body, bool isHtml = true);
    Task SendConfirmationEmailAsync(string to, string token);
    Task SendPasswordResetEmailAsync(string to, string token);
}

public class EmailService(
    ILogger<EmailService> logger,
    IConfiguration configuration,
    IStringLocalizer<SharedResource> localizer) : IEmailService
{
    private readonly SmtpSettings _settings = configuration.GetSection(SmtpSettings.SectionName).Get<SmtpSettings>() ?? new SmtpSettings();

    public async Task SendAsync(string to, string subject, string body, bool isHtml = true)
    {
        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(_settings.SenderName, _settings.SenderEmail));
            message.To.Add(new MailboxAddress("", to));
            message.Subject = subject;

            message.Body = new TextPart(isHtml ? "html" : "plain")
            {
                Text = body
            };

            using var client = new SmtpClient();
            await client.ConnectAsync(_settings.Host, _settings.Port, _settings.EnableSsl);

            if (!string.IsNullOrEmpty(_settings.UserName))
            {
                await client.AuthenticateAsync(_settings.UserName, _settings.Password);
            }

            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            logger.LogInformation("Email sent successfully to {To} with subject: {Subject}", to, subject);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to send email to {To}", to);
        }
    }

    public Task SendConfirmationEmailAsync(string to, string token)
    {
        var subject = localizer["EmailConfirmation_Subject"];
        var body = string.Format(localizer["EmailConfirmation_Body"], to, token);
        return SendAsync(to, subject, body);
    }

    public Task SendPasswordResetEmailAsync(string to, string token)
    {
        var subject = localizer["PasswordReset_Subject"];
        var body = string.Format(localizer["PasswordReset_Body"], to, token);
        return SendAsync(to, subject, body);
    }
}
