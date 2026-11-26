using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Notifications.Responses;

public class NotificationResponse : BaseResponse
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public DateTime? ReadDate { get; set; }
    public string? ActionLink { get; set; }
    public DateTime CreationDate { get; set; }
}