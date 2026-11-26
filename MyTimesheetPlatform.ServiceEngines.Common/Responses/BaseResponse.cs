namespace MyTimesheetPlatform.ServiceEngines.Common;

public abstract class BaseResponse
{
    public bool IsSuccess { get; set; } = true;
    public bool IsPopulated { get; set; }
    public string? WarningMessage { get; set; }
    public string? InformationMessage { get; set; }
    public string? ErrorMessage { get; set; }
}
