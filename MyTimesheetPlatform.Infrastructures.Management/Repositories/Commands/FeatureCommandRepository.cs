using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;

namespace MyTimesheetPlatform.Infrastructures.Management.Repositories.Commands
{
    public class FeatureCommandRepository : IFeatureCommandRepository
    {
        private readonly ApplicationContext context;

        public FeatureCommandRepository(ApplicationContext context)
        {
            this.context = context;
        }

        public async Task AddAsync(Feature feature, CancellationToken cancellationToken = default)
        {
            await context.Features.AddAsync(feature, cancellationToken);
        }

        public Task UpdateAsync(Feature feature, CancellationToken cancellationToken = default)
        {
            context.Features.Update(feature);
            return Task.CompletedTask;
        }

        public Task DeleteAsync(Feature feature, CancellationToken cancellationToken = default)
        {
            context.Features.Remove(feature);
            return Task.CompletedTask;
        }

        public async Task SaveAsync(CancellationToken cancellationToken = default)
        {
            await context.SaveChangesAsync(cancellationToken);
        }
    }
}
