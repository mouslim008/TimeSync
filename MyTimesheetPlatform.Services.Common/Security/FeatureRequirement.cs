using Microsoft.AspNetCore.Authorization;

namespace MyTimesheetPlatform.Services.Common.Security;

public class FeatureRequirement(string featureCode) : IAuthorizationRequirement
{
    public string FeatureCode { get; } = featureCode;
}
