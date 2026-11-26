using MyTimesheetPlatform.Domains.Common;
using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Domains.Management.Repositories.Queries;

public interface IUserQueryRepository : IQueryRepository<User, Guid>
{
    Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task<bool> ExistByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task<bool> AnyAsync(CancellationToken cancellationToken = default);
    Task<IEnumerable<User>> GetByCriteriaAsync(string criteria, CancellationToken cancellationToken = default);
    Task<IEnumerable<User>> GetByRoleIdAsync(Guid roleId, CancellationToken cancellationToken = default);
}