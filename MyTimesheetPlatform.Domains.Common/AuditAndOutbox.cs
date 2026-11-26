using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MyTimesheetPlatform.Domains.Common;

/// <summary>
/// Detailed audit log capturing value changes (Historical data).
/// </summary>
[Table("AuditTrails", Schema = "audit")]
public class AuditTrail : BaseEntity<Guid>
{
    [Required]
    public string EntityName { get; set; } = string.Empty;

    [Required]
    public string EntityId { get; set; } = string.Empty;

    public string Action { get; set; } = string.Empty; // Create, Update, Delete

    public string? OldValues { get; set; } // JSON format representation of the values before the change

    public string? NewValues { get; set; } // JSON format representation of the values after the change

    public string? AffectedColumns { get; set; } // Semi-colon separated list of columns changed

    public static AuditTrail Create(string entityName, string entityId, string action) => new()
    {
        EntityName = entityName,
        EntityId = entityId,
        Action = action
    };
}

/// <summary>
/// Outbox pattern to guarantee reliability of notifications/events after a DB transaction.
/// </summary>
[Table("OutboxMessages", Schema = "audit")]
public class OutboxMessage : BaseEntity<Guid>
{
    [Required]
    public string Type { get; set; } = string.Empty; // Type de message/événement

    [Required]
    public string Content { get; set; } = string.Empty; // Payload JSON

    public DateTime? ProcessedDate { get; set; }

    public string? Error { get; set; } // Si l'envoi a échoué

    public int RetryCount { get; set; }

    public static OutboxMessage Create(string type, string content) => new()
    {
        Type = type,
        Content = content
    };

    public void MarkAsProcessed() => ProcessedDate = DateTime.UtcNow;
    public void Fail(string error)
    {
        Error = error;
        RetryCount++;
    }
}
