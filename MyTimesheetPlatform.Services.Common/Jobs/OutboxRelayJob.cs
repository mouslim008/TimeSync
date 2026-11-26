using Hangfire;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.ComponentModel;
using MyTimesheetPlatform.Contexts.Management.Application;

namespace MyTimesheetPlatform.Services.Common.Jobs;

public interface IOutboxRelayJob
{
    Task ProcessMessagesAsync(CancellationToken ct = default);
}

[DisplayName("System - Outbox Relay (Reliable Messaging)")]
[AutomaticRetry(Attempts = 0)] // We handle retries manually via RetryCount
public class OutboxRelayJob(
    ApplicationContext context,
    ILogger<OutboxRelayJob> logger) : IOutboxRelayJob
{
    public async Task ProcessMessagesAsync(CancellationToken ct = default)
    {
        var messages = await context.OutboxMessages
            .Where(m => m.ProcessedDate == null && m.RetryCount < 5)
            .OrderBy(m => m.CreationDate)
            .Take(50)
            .ToListAsync(ct);

        if (!messages.Any()) return;

        foreach (var message in messages)
        {
            if (ct.IsCancellationRequested) break;

            try
            {
                // Relay logic: simulation of event/message sending
                logger.LogInformation("Processing Outbox {Type}: {Id}", message.Type, message.Id);

                // Actual logic: Publish to Message Bus or call API
                // await eventBus.PublishAsync(JsonConvert.DeserializeObject(message.Content));

                message.MarkAsProcessed();
            }
            catch (Exception ex)
            {
                message.Fail(ex.Message);
                logger.LogError(ex, "Failed to relay Outbox {Id}", message.Id);
            }
        }

        await context.SaveChangesAsync(ct);
    }
}
