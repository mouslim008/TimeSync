using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using MyTimesheetPlatform.Common;

namespace MyTimesheetPlatform.Services.Common.Security;

public class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    public string? UserId => httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier)
                          ?? httpContextAccessor.HttpContext?.Items["CallerId"]?.ToString()
                          ?? "System";

    public string? FullName => httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.Name)
                            ?? "System";
}
