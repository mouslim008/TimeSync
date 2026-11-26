using FluentValidation;

namespace MyTimesheetPlatform.Services.Common.Security;

public class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "Corporate.Gateways";
    public string Audience { get; set; } = "Corporate.Clients";
    public int ExpiryInMinutes { get; set; } = 60;
}

public class JwtOptionsValidator : AbstractValidator<JwtOptions>
{
    public JwtOptionsValidator()
    {
        RuleFor(x => x.Key).NotEmpty().MinimumLength(32).WithMessage("Security Key must be at least 32 characters.");
        RuleFor(x => x.Issuer).NotEmpty();
        RuleFor(x => x.Audience).NotEmpty();
        RuleFor(x => x.ExpiryInMinutes).GreaterThan(0);
    }
}
