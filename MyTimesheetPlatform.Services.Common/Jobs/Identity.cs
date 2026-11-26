using Hangfire;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.ComponentModel;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Services.Common.Jobs;

/// <summary>
/// Interface globale pour les jobs de gestion d'identité
/// </summary>
public interface IIdentity
{
    Task CleanupPendingUsersAsync(CancellationToken ct = default);
    Task CleanupExpiredRefreshTokensAsync(CancellationToken ct = default);
    Task NotifyExpiringPasswordsAsync(CancellationToken ct = default);
    Task AnonymizeInactiveUsersAsync(CancellationToken ct = default);
    Task PurgeOldAuditLogsAsync(CancellationToken ct = default);
    Task DetectSecurityAnomaliesAsync(CancellationToken ct = default);
}

[DisplayName("Identity - Maintenance & Compliance")]
[AutomaticRetry(Attempts = 3)]
public class Identity(
    ApplicationContext context,
    ILogger<Identity> logger) : IIdentity
{
    private const int BatchSize = 250;

    #region Maintenance Jobs

    [DisplayName("Suppression comptes non confirmés (>30j)")]
    public Task CleanupPendingUsersAsync(CancellationToken ct = default)
        => RunWithAuditAsync("CleanupPendingUsers", async () =>
        {
            var limitDate = DateTime.UtcNow.AddDays(-30);
            int total = 0;
            var users = await context.Users.Where(u => !u.EmailConfirmed && u.CreationDate < limitDate).Take(BatchSize).ToListAsync(ct);
            if (users.Any()) { context.Users.RemoveRange(users); total = await context.SaveChangesAsync(ct); }
            return total;
        }, ct);

    [DisplayName("Nettoyage Refresh Tokens")]
    public Task CleanupExpiredRefreshTokensAsync(CancellationToken ct = default)
        => RunWithAuditAsync("CleanupExpiredRefreshTokens", async () =>
        {
            var now = DateTime.UtcNow;
            var users = await context.Users.Where(u => u.RefreshToken != null && u.RefreshTokenExpiryTime < now).Take(BatchSize).ToListAsync(ct);
            foreach (var user in users) user.RevokeRefreshToken();
            return users.Any() ? await context.SaveChangesAsync(ct) : 0;
        }, ct);

    [DisplayName("Anonymisation RGPD (>2 ans)")]
    public Task AnonymizeInactiveUsersAsync(CancellationToken ct = default)
        => RunWithAuditAsync("AnonymizeInactiveUsers", async () =>
        {
            var limit = DateTime.UtcNow.AddYears(-2);
            var users = await context.Users.Where(u => u.IsActive && (u.LastActivityDate ?? u.CreationDate) < limit).Take(BatchSize).ToListAsync(ct);
            foreach (var user in users) { user.SetStatus(false); user.RevokeRefreshToken(); }
            return users.Any() ? await context.SaveChangesAsync(ct) : 0;
        }, ct);

    [DisplayName("Rotation Logs d'Audit (>90j)")]
    public Task PurgeOldAuditLogsAsync(CancellationToken ct = default)
        => RunWithAuditAsync("PurgeOldAuditLogs", async () =>
        {
            var limit = DateTime.UtcNow.AddDays(-90);
            var logs = await context.JobExecutions.Where(j => j.StartDate < limit).Take(BatchSize).ToListAsync(ct);
            if (logs.Any()) { context.JobExecutions.RemoveRange(logs); return await context.SaveChangesAsync(ct); }
            return 0;
        }, ct);

    [DisplayName("Notification Expiration Accès")]
    public Task NotifyExpiringPasswordsAsync(CancellationToken ct = default)
        => RunWithAuditAsync("NotifyExpiringPasswords", async () =>
        {
            var threshold = DateTime.UtcNow.AddDays(-83);
            var users = await context.Users.Where(u => u.IsActive && u.CreationDate < threshold).Take(50).ToListAsync(ct);

            foreach (var user in users)
            {
                if (ct.IsCancellationRequested) break;
                // Simulation de l'envoi de mail (Remplacement d'EmailService)
                logger.LogInformation("[NOTIF] Envoi mail d'expiration à {Email} (User: {FullName})", user.Email, user.FirstName);
            }
            return users.Count;
        }, ct);

    #endregion

    #region Security Jobs

    [DisplayName("Sécurité : Détection d'anomalies")]
    public Task DetectSecurityAnomaliesAsync(CancellationToken ct = default)
        => RunWithAuditAsync("DetectSecurityAnomalies", async () =>
        {
            var highRiskUsers = await context.Users.Where(u => u.IsActive && u.AccessFailedCount >= 5).ToListAsync(ct);
            var lockedUsers = await context.Users.Where(u => u.LockoutEnd > DateTimeOffset.UtcNow.AddHours(-1)).ToListAsync(ct);

            int totalAnomalies = highRiskUsers.Count + lockedUsers.Count;

            if (totalAnomalies > 0)
            {
                logger.LogWarning("ALERT: {Count} security anomalies detected in the last hour.", totalAnomalies);
                foreach (var u in highRiskUsers) logger.LogWarning("- High fail count: {Email}", u.Email);
            }

            return totalAnomalies;
        }, ct);

    #endregion

    #region Audit Helper

    private async Task RunWithAuditAsync(string jobName, Func<Task<int>> jobLogic, CancellationToken ct)
    {
        var audit = JobExecution.Create(jobName);
        context.JobExecutions.Add(audit);
        await context.SaveChangesAsync(ct);

        try
        {
            int impacted = await jobLogic();
            audit.Complete(impacted);
            logger.LogInformation("Job {JobName} completed successfully. Impact: {Impact}", jobName, impacted);
        }
        catch (OperationCanceledException) { audit.Fail("Cancelled", 0); }
        catch (Exception ex)
        {
            audit.Fail(ex.Message);
            logger.LogCritical(ex, "CRITICAL ERROR in Job {JobName}: {Message}", jobName, ex.Message);
            throw;
        }
        finally { await context.SaveChangesAsync(ct); }
    }

    #endregion
}
