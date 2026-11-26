using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.Domains.Management.Enumerations;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

public class TimesheetValidationItemResponse : BaseResponse
{
    public Guid Id { get; set; }
    public Guid ValidatorId { get; set; }
    public ValidationStatus Status { get; set; }
    public int ValidationLevel { get; set; }
    public string? Comment { get; set; }
    public DateTime? ValidationDate { get; set; }
}

