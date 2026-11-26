using Hangfire;
using Serilog;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.ServiceEngines.Common.Extensions;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Queries;
using MyTimesheetPlatform.Services.Common.Extensions;

try
{
    var builder = WebApplication.CreateBuilder(args);

    // Add shared logging
    builder.Services.AddSharedLogging(builder.Configuration, "FrontalService");

    Log.Information("Starting FrontalService");

    // Add services to the container
    builder.Services.AddSharedLocalization();
    builder.Services.AddSharedRateLimiting();
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("FrontCors", policy =>
        {
            policy
                .AllowAnyOrigin()
                .AllowAnyHeader()
                .AllowAnyMethod();
        });
    });
    builder.Services.AddControllers(options =>
    {
        options.Filters.Add<MyTimesheetPlatform.Services.Common.Filters.ResponseLocalizationFilter>();
    })
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.Common.Controllers.HealthStatusController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.FrontalService.Controllers.UserController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.FrontalService.Controllers.ProjectController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.FrontalService.Controllers.WorkTaskController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.FrontalService.Controllers.AssignmentController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.FrontalService.Controllers.NotificationController).Assembly);
    builder.Services.AddSharedAuthentication(builder.Configuration);
    builder.Services.AddSharedAuthorization();
    builder.Services.AddSharedApiVersioning(builder.Configuration);
    builder.Services.AddSharedSwagger("FrontalService");
    builder.Services.AddSharedCurrentUserService();
    builder.Services.AddSharedHangfire(builder.Configuration);
    builder.Services.AddSharedRedis(builder.Configuration);

    // Module Management Registration
    builder.Services.Add(builder.Configuration, typeof(ExistUserQuery).Assembly);

    builder.Services.AddHttpContextAccessor();
    
    builder.Services.AddHttpClient<MyTimesheetPlatform.Services.FrontalService.Services.GeminiService>();

    // Add Health Checks
    builder.Services.AddHealthChecks();

    var app = builder.Build();

    // Use the Tech Lead Standard Stack (Middleware, CorrelationId, Exception Handling, HealthChecks)
    app.UseTechLeadStandardStack();
    app.UseCors("FrontCors");

    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI(options =>
        {
            var provider = app.Services.GetRequiredService<Asp.Versioning.ApiExplorer.IApiVersionDescriptionProvider>();
            foreach (var description in provider.ApiVersionDescriptions)
            {
                options.SwaggerEndpoint($"/swagger/{description.GroupName}/swagger.json", description.GroupName.ToUpperInvariant());
            }
        });
    }

    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

    // Hangfire Dashboard (No Auth in dev/tutorial, add auth for production)
    app.UseHangfireDashboard("/hangfire");
    app.UseSharedHangfireJobs();

    // Seed initial data
    using (var scope = app.Services.CreateScope())
    {
        var services = scope.ServiceProvider;
        var context = services.GetRequiredService<ApplicationContext>();
        await ApplicationContextSeed.SeedAsync(context);
    }

    app.UseRateLimiter();
    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers();

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Host terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}

public partial class Program { }