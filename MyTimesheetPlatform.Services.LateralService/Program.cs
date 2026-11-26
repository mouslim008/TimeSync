using Serilog;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.ServiceEngines.Common.Extensions;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Queries;
using MyTimesheetPlatform.Services.Common.Extensions;

try
{

    var builder = WebApplication.CreateBuilder(args);

    // Add shared logging
    builder.Services.AddSharedLogging(builder.Configuration, "LateralService");

    Log.Information("Starting LateralService");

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
    .AddJsonOptions(options => {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    })
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.Common.Controllers.HealthStatusController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.LateralService.Controllers.UserController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.LateralService.Controllers.ProjectController).Assembly)
    .AddApplicationPart(typeof(MyTimesheetPlatform.Services.LateralService.Controllers.WorkTaskController).Assembly);
    builder.Services.AddSharedAuthentication(builder.Configuration);
    builder.Services.AddSharedAuthorization();
    builder.Services.AddSharedApiVersioning(builder.Configuration);
    builder.Services.AddSharedSwagger("LateralService");
    builder.Services.AddSharedCurrentUserService();
    builder.Services.AddSharedHangfire(builder.Configuration);
    builder.Services.AddSharedRedis(builder.Configuration);

    // Module Management Registration
    builder.Services.Add(builder.Configuration, typeof(ExistUserQuery).Assembly);

    // Add Health Checks
    builder.Services.AddHealthChecks();

    builder.Services.AddHttpContextAccessor();

    var app = builder.Build();

    // Configure the HTTP request pipeline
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

    // Use the Tech Lead Standard Stack
    app.UseTechLeadStandardStack();
    app.UseCors("FrontCors");

    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

    // la partie seed 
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