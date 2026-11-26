using MyTimesheetPlatform.Domains.Management.Entities;
using Microsoft.EntityFrameworkCore;

namespace MyTimesheetPlatform.Contexts.Management.Application;

public static class ApplicationContextSeed
{
    public static async Task SeedAsync(ApplicationContext context)
    {
        // 1. Seed Features
        if (!context.Features.Any())
        {
            var features = new List<Feature>
            {
                Feature.Create("Manage Users", "FEA_IDENTITY_MANAGE_USERS", "Permission to create, update and delete users"),
                Feature.Create("View Reports", "FEA_REPORTS_VIEW", "Permission to view timesheet reports"),
                Feature.Create("Manage Projects", "FEA_PROJECT_MANAGE", "Permission to manage projects and tasks")
            };
            context.Features.AddRange(features);
            await context.SaveChangesAsync();
        }

        // 2. Seed Roles
        if (!context.Roles.Any())
        {
            var roles = new List<Role>
            {
                Role.Create("Administrator", "Full access to the system"),
                Role.Create("HR", "Human resources management access"),
                Role.Create("Manager", "Team management access"),
                Role.Create("Employee", "Standard employee access")
            };

            context.Roles.AddRange(roles);
            await context.SaveChangesAsync();

            var adminRole = roles.First(r => r.Name == "Administrator");
            // Link Features to Admin Role
            var allFeatures = context.Features.ToList();
            foreach (var feature in allFeatures)
            {
                adminRole.AddFeature(feature.Id);
            }
            await context.SaveChangesAsync();
        }

        // 2.5 Seed Dummy Task for Timesheet Lines
        var dummyTaskId = Guid.Parse("22222222-2222-2222-2222-222222222222");
        if (!context.Tasks.Any(t => t.Id == dummyTaskId))
        {
            context.Tasks.Add(WorkTask.Create(dummyTaskId, "General", "Default task for timesheet entries", Guid.Empty));
            await context.SaveChangesAsync();
        }

        // 3. Seed Default Admin User
        var adminPasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin");
        var adminRoleEntity = await context.Roles.FirstOrDefaultAsync(r => r.Name == "Administrator");
        if (adminRoleEntity == null)
        {
            adminRoleEntity = Role.Create("Administrator", "Full access to the system");
            context.Roles.Add(adminRoleEntity);
            await context.SaveChangesAsync();
        }

        var adminUser = await context.Users
            .Include(u => u.UserRoles)
            .FirstOrDefaultAsync(u => u.Email == "Admin@gmail.com");

        if (adminUser == null)
        {
            adminUser = User.Create(
                "System",
                "Administrator",
                "Admin@gmail.com",
                adminPasswordHash
            );
            adminUser.AddRole(adminRoleEntity.Id);
            context.Users.Add(adminUser);
        }
        else
        {
            adminUser.ChangePassword(adminPasswordHash);
            
            var otherRoles = adminUser.UserRoles.Where(ur => ur.RoleId != adminRoleEntity.Id).ToList();
            foreach (var userRole in otherRoles)
            {
                adminUser.RemoveRole(userRole.RoleId);
            }
            
            adminUser.AddRole(adminRoleEntity.Id);
        }

        await context.SaveChangesAsync();
    }
}
