using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;

namespace MyTimesheetPlatform.Infrastructures.Management.Repositories.Queries
{
    public class FeatureQueryRepository : IFeatureQueryRepository
    {
        private readonly ApplicationContext context;

        public FeatureQueryRepository(ApplicationContext context)
        {
            this.context = context;
        }

        public async Task<Feature?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return await context.Features.FindAsync(new object[] { id }, cancellationToken);
        }

        public async Task<Feature?> GetByCodeAsync(string code, CancellationToken cancellationToken = default)
        {
            return await context.Features.FirstOrDefaultAsync(f => f.Code == code, cancellationToken);
        }

        public async Task<List<Feature>> GetAllAsync(CancellationToken cancellationToken = default)
        {
            return await context.Features.ToListAsync(cancellationToken);
        }
    }
}
