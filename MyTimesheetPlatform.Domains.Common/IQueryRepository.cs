namespace MyTimesheetPlatform.Domains.Common
{
    public interface IQueryRepository<T, TId> where TId : struct
    {
        Task<T?> GetByIdAsync(TId id, CancellationToken cancellationToken = default);
        Task<IEnumerable<T>> GetAllAsync(CancellationToken cancellationToken = default);
    }
}