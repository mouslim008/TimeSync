using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;
using MyTimesheetPlatform.Domains.Management.Enumerations;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("Validations", Schema = "management")]
public class Validation : BaseEntity<Guid>
{
    public Guid TimesheetId { get; set; }
    public Guid ValidatorId { get; set; }
    public ValidationStatus Status { get; set; } = ValidationStatus.Pending;
    public string? Comment { get; set; }
    public DateTime? ValidationDate { get; set; }
    public int ValidationLevel { get; set; }
    public int Order { get; set; }
    public bool IsDeleted { get; set; }

    [ForeignKey(nameof(TimesheetId))]
    public Timesheet? Timesheet { get; set; }
}

