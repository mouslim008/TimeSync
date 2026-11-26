using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Projects.Responses;

public class ProjectResponse : BaseResponse
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal BudgetHours { get; set; }
    public decimal EstimatedHours => BudgetHours;
    public string Status { get; set; } = string.Empty;
    public bool IsArchived { get; set; }
}
