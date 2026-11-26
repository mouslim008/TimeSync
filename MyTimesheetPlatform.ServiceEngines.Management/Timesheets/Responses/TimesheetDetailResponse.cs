using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.Domains.Management.Enumerations;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

public class TimesheetDetailResponse : BaseResponse
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string UserFullName { get; set; } = string.Empty;
    public DateTime TimesheetDate { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public TimesheetStatus Status { get; set; }
    public decimal TotalHours { get; set; }
    public string? Comment { get; set; }
    public List<TimesheetLineResponse> Lines { get; set; } = new();
    public List<TimesheetValidationItemResponse> Validations { get; set; } = new();
}

