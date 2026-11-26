using FluentValidation;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.Infrastructures.Management.Extensions;
using MyTimesheetPlatform.Infrastructures.Management.Repositories.Commands;
using MyTimesheetPlatform.Infrastructures.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common.Services;

namespace MyTimesheetPlatform.ServiceEngines.Common.Extensions;

public static class ServiceRegistrationExtensions
{
    public static IServiceCollection Add(this IServiceCollection services, IConfiguration configuration, params Assembly[] additionalAssemblies)
    {
        // Assemblies to scan
        var assembliesToScan = new List<Assembly> { typeof(CommonMarker).Assembly };
        if (additionalAssemblies != null && additionalAssemblies.Length > 0)
        {
            assembliesToScan.AddRange(additionalAssemblies);
        }

        services.AddManagementDbContext(configuration);

        // Repositories
        services.AddTransient<IUserCommandRepository, UserCommandRepository>();
        services.AddTransient<IUserQueryRepository, UserQueryRepository>();
        services.AddTransient<IRoleCommandRepository, RoleCommandRepository>();
        services.AddTransient<IRoleQueryRepository, RoleQueryRepository>();
        services.AddTransient<IFeatureCommandRepository, FeatureCommandRepository>();
        services.AddTransient<IFeatureQueryRepository, FeatureQueryRepository>();
        services.AddTransient<IServiceCommandRepository, ServiceCommandRepository>();
        services.AddTransient<IServiceQueryRepository, ServiceQueryRepository>();
        services.AddTransient<IProjectCommandRepository, ProjectCommandRepository>();
        services.AddTransient<IProjectQueryRepository, ProjectQueryRepository>();
        services.AddTransient<IAssignmentCommandRepository, AssignmentCommandRepository>();
        services.AddTransient<IAssignmentQueryRepository, AssignmentQueryRepository>();
        services.AddTransient<IWorkTaskCommandRepository, WorkTaskCommandRepository>();
        services.AddTransient<IWorkTaskQueryRepository, WorkTaskQueryRepository>();
        services.AddTransient<ITimesheetCommandRepository, TimesheetCommandRepository>();
        services.AddTransient<ITimesheetQueryRepository, TimesheetQueryRepository>();
        services.AddTransient<ITimesheetLineCommandRepository, TimesheetLineCommandRepository>();
        services.AddTransient<ITimesheetLineQueryRepository, TimesheetLineQueryRepository>();
        services.AddTransient<INotificationCommandRepository, NotificationCommandRepository>();
        services.AddTransient<INotificationQueryRepository, NotificationQueryRepository>();
        services.AddTransient<IValidationCommandRepository, ValidationCommandRepository>();
        services.AddTransient<IValidationQueryRepository, ValidationQueryRepository>();

        // Core Services
        services.AddTransient<ITokenService, TokenService>();
        services.AddTransient<IEmailService, EmailService>();

        // MediatR & AutoMapper & FluentValidation
        services.AddValidatorsFromAssemblies(assembliesToScan);

        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssemblies(assembliesToScan.ToArray());

            cfg.AddOpenBehavior(typeof(MyTimesheetPlatform.ServiceEngines.Common.Behaviors.LoggingBehavior<,>));
            cfg.AddOpenBehavior(typeof(MyTimesheetPlatform.ServiceEngines.Common.Behaviors.LocalizationBehavior<,>));
            cfg.AddOpenBehavior(typeof(MyTimesheetPlatform.ServiceEngines.Common.Behaviors.ValidationBehavior<,>));
        });

        services.AddAutoMapper(cfg => cfg.AddMaps(assembliesToScan));

        return services;
    }
}
