using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;
using MyTimesheetPlatform.Domains.Management.Enumerations;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("Timesheets", Schema = "management")]
public class Timesheet : BaseEntity<Guid>
{
    public Guid UserId { get; set; }
    public DateTime TimesheetDate { get; set; } = DateTime.UtcNow.Date;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public TimesheetStatus Status { get; set; } = TimesheetStatus.Draft;
    public decimal TotalHours { get; set; }
    public string? Comment { get; set; }
    public string? PeriodRef { get; set; }
    public bool IsDeleted { get; set; }

    [ForeignKey(nameof(UserId))]
    public User? User { get; set; }

    public ICollection<TimesheetLine> Lines { get; set; } = new List<TimesheetLine>();
    public ICollection<Validation> Validations { get; set; } = new List<Validation>();
}

