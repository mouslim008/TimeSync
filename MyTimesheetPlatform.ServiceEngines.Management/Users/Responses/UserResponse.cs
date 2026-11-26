using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

public class UserResponse : BaseResponse
{
    public Guid Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public DateTime? HireDate { get; set; }
    public string? Matricule { get; set; }
    public string? ProfileImage { get; set; }
    public bool IsActive { get; set; }
    public List<RoleResponse> Roles { get; set; } = new();
}