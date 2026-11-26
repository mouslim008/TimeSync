using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Domains.Management.Repositories.Queries
{
    public interface IRoleQueryRepository
    {
        Task<Role?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
        Task<Role?> GetByNameAsync(string name, CancellationToken cancellationToken = default);
        Task<List<Role>> GetAllAsync(CancellationToken cancellationToken = default);
    }
}
