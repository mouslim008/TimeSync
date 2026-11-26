using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;

namespace MyTimesheetPlatform.Services.Common.Security;

public class FeaturePolicyProvider(IOptions<AuthorizationOptions> options) : DefaultAuthorizationPolicyProvider(options)
{
    public override async Task<AuthorizationPolicy?> GetPolicyAsync(string policyName)
    {
        var policy = await base.GetPolicyAsync(policyName);

        if (policy == null && policyName.StartsWith("Feature_", StringComparison.OrdinalIgnoreCase))
        {
            var featureCode = policyName.Substring("Feature_".Length);
            var policyBuilder = new AuthorizationPolicyBuilder();
            policyBuilder.AddRequirements(new FeatureRequirement(featureCode));
            return policyBuilder.Build();
        }

        return policy;
    }
}
