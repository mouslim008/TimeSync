using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Domains.Management.Repositories.Commands
{
    public interface IRoleCommandRepository
    {
        Task AddAsync(Role role, CancellationToken cancellationToken = default);
        Task UpdateAsync(Role role, CancellationToken cancellationToken = default);
        Task DeleteAsync(Role role, CancellationToken cancellationToken = default);
        Task SaveAsync(CancellationToken cancellationToken = default);
    }
}