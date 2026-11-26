using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;

namespace MyTimesheetPlatform.Infrastructures.Management.Repositories.Queries
{
    public class RoleQueryRepository : IRoleQueryRepository
    {
        private readonly ApplicationContext context;

        public RoleQueryRepository(ApplicationContext context)
        {
            this.context = context;
        }

        public async Task<Role?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return await context.Roles
                .Include(r => r.RoleFeatures)
                    .ThenInclude(rf => rf.Feature)
                .FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
        }

        public async Task<Role?> GetByNameAsync(string name, CancellationToken cancellationToken = default)
        {
            return await context.Roles
                .Include(r => r.RoleFeatures)
                    .ThenInclude(rf => rf.Feature)
                .FirstOrDefaultAsync(r => r.Name == name, cancellationToken);
        }

        public async Task<List<Role>> GetAllAsync(CancellationToken cancellationToken = default)
        {
            return await context.Roles
                .Include(r => r.RoleFeatures)
                    .ThenInclude(rf => rf.Feature)
                .ToListAsync(cancellationToken);
        }
    }
}
