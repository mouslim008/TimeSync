using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("TimesheetLines", Schema = "management")]
public class TimesheetLine : BaseEntity<Guid>
{
    public Guid TimesheetId { get; set; }
    public Guid TaskId { get; set; }
    public DateTime WorkDate { get; set; }
    public TimeSpan? StartTime { get; set; } // Heure de début
    public decimal? Break1Duration { get; set; } // Pause 1 - Durée (in hours)
    public decimal? Break2Duration { get; set; } // Pause 2 - Durée (in hours)
    public TimeSpan? EndTime { get; set; } // Heure de fin
    public decimal WorkedHours { get; set; }
    public string? Description { get; set; }
    public bool IsDeleted { get; set; }

    [ForeignKey(nameof(TimesheetId))]
    public Timesheet? Timesheet { get; set; }

    [ForeignKey(nameof(TaskId))]
    public WorkTask? Task { get; set; }
}

