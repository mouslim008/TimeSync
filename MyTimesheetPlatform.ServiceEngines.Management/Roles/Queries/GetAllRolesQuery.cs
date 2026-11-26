using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Queries
{
    public class GetAllRolesQuery : BaseRequest<ListResponse<RoleResponse>>
    {
        #region Constructors

        public GetAllRolesQuery() { }

        #endregion Constructors
    }

    public class GetAllRolesHandler : IRequestHandler<GetAllRolesQuery, ListResponse<RoleResponse>>
    {
        #region Fields

        private readonly IRoleQueryRepository roleQueryRepository;
        private readonly IMapper mapper;

        #endregion Fields

        #region Constructors

        public GetAllRolesHandler(IRoleQueryRepository roleQueryRepository, IMapper mapper)
        {
            this.roleQueryRepository = roleQueryRepository;
            this.mapper = mapper;
        }

        #endregion Constructors

        #region Methods

        public async Task<ListResponse<RoleResponse>> Handle(GetAllRolesQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<RoleResponse>();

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

                if (response.IsSuccess)
                {
                    var roles = await roleQueryRepository.GetAllAsync(cancellationToken);
                    response.Items = mapper.Map<List<RoleResponse>>(roles);
                    response.IsSuccess = true;
                    response.IsPopulated = response.Items.Count > 0;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}


