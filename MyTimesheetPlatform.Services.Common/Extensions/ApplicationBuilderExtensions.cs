using Microsoft.AspNetCore.Builder;
using Serilog;
using MyTimesheetPlatform.Services.Common.Middlewares;

namespace MyTimesheetPlatform.Services.Common.Extensions;

public static class ApplicationBuilderExtensions
{
    public static IApplicationBuilder UseTechLeadStandardStack(this IApplicationBuilder app)
    {
        app.UseMiddleware<CorrelationIdMiddleware>();
        app.UseMiddleware<ExceptionHandlingMiddleware>();

        // Serilog request logging
        app.UseSerilogRequestLogging();

        // Standard health check
        app.UseHealthChecks("/health");

        var supportedCultures = new[] { "en-US", "fr-FR" };
        var localizationOptions = new RequestLocalizationOptions()
            .SetDefaultCulture(supportedCultures[0])
            .AddSupportedCultures(supportedCultures)
            .AddSupportedUICultures(supportedCultures);

        app.UseRequestLocalization(localizationOptions);

        return app;
    }
}
