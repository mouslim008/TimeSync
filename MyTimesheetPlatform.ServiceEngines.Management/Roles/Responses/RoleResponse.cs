using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Responses;

public class RoleResponse : BaseResponse
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public List<FeatureResponse> Features { get; set; } = new();
}
