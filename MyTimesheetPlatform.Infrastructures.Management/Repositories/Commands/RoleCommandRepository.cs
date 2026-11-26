using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;

namespace MyTimesheetPlatform.Infrastructures.Management.Repositories.Commands
{
    public class RoleCommandRepository : IRoleCommandRepository
    {
        private readonly ApplicationContext context;

        public RoleCommandRepository(ApplicationContext context)
        {
            this.context = context;
        }

        public async Task AddAsync(Role role, CancellationToken cancellationToken = default)
        {
            await context.Roles.AddAsync(role, cancellationToken);
        }

        public Task UpdateAsync(Role role, CancellationToken cancellationToken = default)
        {
            context.Roles.Update(role);
            return Task.CompletedTask;
        }

        public Task DeleteAsync(Role role, CancellationToken cancellationToken = default)
        {
            context.Roles.Remove(role);
            return Task.CompletedTask;
        }

        public async Task SaveAsync(CancellationToken cancellationToken = default)
        {
            await context.SaveChangesAsync(cancellationToken);
        }
    }
}
