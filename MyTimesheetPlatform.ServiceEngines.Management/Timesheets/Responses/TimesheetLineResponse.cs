using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

public class TimesheetLineResponse
{
    public Guid Id { get; set; }
    public Guid TaskId { get; set; }
    public string? TaskName { get; set; }
    public string? ProjectName { get; set; }
    public DateTime WorkDate { get; set; }
    public TimeSpan? StartTime { get; set; }
    public decimal? Break1Duration { get; set; }
    public decimal? Break2Duration { get; set; }
    public TimeSpan? EndTime { get; set; }
    public decimal WorkedHours { get; set; }
    public string? Description { get; set; }
}

