namespace MyTimesheetPlatform.Common;

public interface ICurrentUserService
{
    string? UserId { get; }
    string? FullName { get; }
}
