using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Queries
{
    public class GetRoleByIdQuery : BaseRequest<RoleResponse>
    {
        #region Properties

        public Guid Id { get; set; }

        #endregion Properties

        #region Constructors

        public GetRoleByIdQuery() { }
        public GetRoleByIdQuery(Guid id) => Id = id;

        #endregion Constructors
    }

    public class GetRoleByIdHandler : IRequestHandler<GetRoleByIdQuery, RoleResponse>
    {
        #region Fields

        private readonly IRoleQueryRepository roleQueryRepository;
        private readonly IMapper mapper;

        #endregion Fields

        #region Constructors

        public GetRoleByIdHandler(IRoleQueryRepository roleQueryRepository, IMapper mapper)
        {
            this.roleQueryRepository = roleQueryRepository;
            this.mapper = mapper;
        }

        #endregion Constructors

        #region Methods

        public async Task<RoleResponse> Handle(GetRoleByIdQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new RoleResponse();

                if (request.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                if (request.CallerId.IsNullOrWhiteSpace())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.CallerIdRequired;
                    return response;
                }

                var role = await roleQueryRepository.GetByIdAsync(request.Id, cancellationToken);

                if (role.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RoleNotFound;
                    return response;
                }

                if (response.IsSuccess)
                {
                    mapper.Map(role, response);
                    response.IsSuccess = true;
                    response.IsPopulated = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}


