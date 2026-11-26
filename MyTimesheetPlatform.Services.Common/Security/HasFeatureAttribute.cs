using Microsoft.AspNetCore.Authorization;

namespace MyTimesheetPlatform.Services.Common.Security;

public class HasFeatureAttribute : AuthorizeAttribute
{
    public HasFeatureAttribute(string featureCode)
    {
        Policy = $"Feature_{featureCode}";
    }
}
