using Hangfire;
using Hangfire.MemoryStorage;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Contexts.Management.Application;

namespace MyTimesheetPlatform.Tests.Integration;

public class CustomWebApplicationFactory<TProgram> : WebApplicationFactory<TProgram> where TProgram : class
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureAppConfiguration((context, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                { "ConnectionStrings:DefaultConnection", "Server=(localdb)\\mssqllocaldb;Database=dummy;Trusted_Connection=True;" },
                { "Redis:ConnectionString", "localhost:6379" },
                { "Jwt:Key", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" },
                { "Jwt:Issuer", "Corporate.Testing" },
                { "Jwt:Audience", "Corporate.Users" },
                { "Jwt:ExpiryInMinutes", "60" }
            });
        });

        builder.ConfigureTestServices(services =>
        {
            // Remove ALL registrations related to ApplicationContext and EF Core providers
            services.RemoveAll<DbContextOptions<ApplicationContext>>();
            services.RemoveAll<ApplicationContext>();

            // Also remove internal EF Core service provider descriptors that cache the SqlServer provider
            var efDescriptors = services
                .Where(d => d.ServiceType.FullName != null &&
                            (d.ServiceType.FullName.Contains("EntityFrameworkCore") ||
                             d.ServiceType.FullName.Contains("DbContextOptions")))
                .ToList();

            foreach (var d in efDescriptors)
            {
                services.Remove(d);
            }

            // Register ApplicationContext with InMemory database using a unique name for this factory instance
            var dbName = $"TestingDb_{Guid.NewGuid()}";
            services.AddDbContext<ApplicationContext>(options =>
            {
                options.UseInMemoryDatabase(dbName);
            });

            // Register a mock CurrentUserService
            services.AddScoped<ICurrentUserService, TestCurrentUserService>();

            // Mock Hangfire for integration tests
            // We remove the Hangfire server hosted service to prevent background processing in tests
            var hangfireServer = services.FirstOrDefault(d => d.ServiceType.Name.Contains("BackgroundJobServerHostedService"));
            if (hangfireServer != null) services.Remove(hangfireServer);

            services.AddHangfire(config => config.UseMemoryStorage());

            // Mock Redis for integration tests (using In-Memory cache)
            services.RemoveAll<Microsoft.Extensions.Caching.Distributed.IDistributedCache>();
            services.AddDistributedMemoryCache();
        });
    }

    public ApplicationContext GetDbContext()
    {
        var scope = Services.CreateScope();
        return scope.ServiceProvider.GetRequiredService<ApplicationContext>();
    }

    private class TestCurrentUserService : ICurrentUserService
    {
        public string? UserId => "TestUser";
        public string? FullName => "Test Admin";
    }
}
