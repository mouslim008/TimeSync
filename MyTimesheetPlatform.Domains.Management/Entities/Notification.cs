using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("Notifications", Schema = "management")]
public class Notification : BaseEntity<Guid>
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime? ReadDate { get; set; }
    public string? ActionLink { get; set; }
    public bool IsDeleted { get; set; }

    [ForeignKey(nameof(UserId))]
    public User? User { get; set; }
}

