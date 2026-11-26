using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.Infrastructures.Common.Repositories.Queries;

namespace MyTimesheetPlatform.Infrastructures.Management.Repositories.Queries
{
    public class UserQueryRepository(ApplicationContext context)
        : QueryRepository<User, Guid>(context), IUserQueryRepository
    {
        private readonly new ApplicationContext _context = context;

        public override async Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        }

        public override async Task<IEnumerable<User>> GetAllAsync(CancellationToken cancellationToken = default)
        {
            return await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .ToListAsync(cancellationToken);
        }

        public async Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken)
        {
            return await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.Email == email, cancellationToken);
        }

        public async Task<bool> ExistByEmailAsync(string email, CancellationToken cancellationToken)
        {
            return await _context.Users.AnyAsync(u => u.Email == email, cancellationToken);
        }

        public async Task<bool> AnyAsync(CancellationToken cancellationToken)
        {
            return await _context.Users.AnyAsync(cancellationToken);
        }

        public async Task<IEnumerable<User>> GetByCriteriaAsync(string criteria, CancellationToken cancellationToken)
        {
            return await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Where(u => u.FirstName.Contains(criteria)
                         || u.LastName.Contains(criteria)
                         || u.Email.Contains(criteria))
                .ToListAsync(cancellationToken);
        }

        public async Task<IEnumerable<User>> GetByRoleIdAsync(Guid roleId, CancellationToken cancellationToken)
        {
            return await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Where(u => u.UserRoles.Any(ur => ur.RoleId == roleId))
                .ToListAsync(cancellationToken);
        }
    }
}