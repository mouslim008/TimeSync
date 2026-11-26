using Microsoft.AspNetCore.Authorization;

namespace MyTimesheetPlatform.Services.Common.Security;

public class FeatureAuthorizationHandler : AuthorizationHandler<FeatureRequirement>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, FeatureRequirement requirement)
    {
        // On cherche le claim de type "feature" qui correspond au code requis
        if (context.User.HasClaim(c => c.Type == "feature" && c.Value == requirement.FeatureCode))
        {
            context.Succeed(requirement);
        }

        return Task.CompletedTask;
    }
}
