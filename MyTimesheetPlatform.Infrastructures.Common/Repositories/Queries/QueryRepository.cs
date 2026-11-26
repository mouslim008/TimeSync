using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Infrastructures.Common.Repositories.Queries;

public class QueryRepository<T, TId>(DbContext context) : IQueryRepository<T, TId>
    where T : class
    where TId : struct
{
    protected readonly DbContext _context = context;
    protected readonly DbSet<T> _dbSet = context.Set<T>();

    public virtual async Task<T?> GetByIdAsync(TId id, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FindAsync(new object[] { id }, cancellationToken);
    }

    public virtual async Task<IEnumerable<T>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _dbSet.ToListAsync(cancellationToken);
    }
}
