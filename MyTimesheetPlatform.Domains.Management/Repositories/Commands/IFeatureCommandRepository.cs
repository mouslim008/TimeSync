using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Domains.Management.Repositories.Commands
{
    public interface IFeatureCommandRepository
    {
        Task AddAsync(Feature feature, CancellationToken cancellationToken = default);
        Task UpdateAsync(Feature feature, CancellationToken cancellationToken = default);
        Task DeleteAsync(Feature feature, CancellationToken cancellationToken = default);
        Task SaveAsync(CancellationToken cancellationToken = default);
    }
}
