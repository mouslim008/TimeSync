using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MyTimesheetPlatform.Contexts.Management.Application;

namespace MyTimesheetPlatform.Infrastructures.Management.Extensions;

public static class ManagementDbContextRegistration
{
    public static IServiceCollection AddManagementDbContext(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<ApplicationContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("DefaultConnection")));

        return services;
    }
}

