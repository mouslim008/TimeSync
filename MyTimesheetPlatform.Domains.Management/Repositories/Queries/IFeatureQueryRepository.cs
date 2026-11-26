using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Domains.Management.Repositories.Queries
{
    public interface IFeatureQueryRepository
    {
        Task<Feature?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
        Task<Feature?> GetByCodeAsync(string code, CancellationToken cancellationToken = default);
        Task<List<Feature>> GetAllAsync(CancellationToken cancellationToken = default);
    }
}
