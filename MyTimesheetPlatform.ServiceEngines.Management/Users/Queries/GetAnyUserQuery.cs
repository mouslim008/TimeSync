using MediatR;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class GetAnyUserQuery : BaseRequest<bool>
    {
    }

    public class GetAnyUserHandler : IRequestHandler<GetAnyUserQuery, bool>
    {
        private readonly IUserQueryRepository _userQueryRepository;

        public GetAnyUserHandler(IUserQueryRepository userQueryRepository)
        {
            _userQueryRepository = userQueryRepository;
        }

        public async Task<bool> Handle(GetAnyUserQuery request, CancellationToken cancellationToken)
        {
            return await _userQueryRepository.AnyAsync(cancellationToken);
        }
    }
}
