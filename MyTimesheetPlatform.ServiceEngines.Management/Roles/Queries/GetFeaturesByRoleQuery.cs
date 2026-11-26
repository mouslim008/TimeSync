using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Queries
{
    public class GetFeaturesByRoleQuery : BaseRequest<ListResponse<FeatureResponse>>
    {
        public Guid RoleId { get; set; }
    }

    public class GetFeaturesByRoleHandler : IRequestHandler<GetFeaturesByRoleQuery, ListResponse<FeatureResponse>>
    {
        private readonly IRoleQueryRepository roleQueryRepository;
        private readonly IMapper mapper;

        public GetFeaturesByRoleHandler(IRoleQueryRepository roleQueryRepository, IMapper mapper)
        {
            this.roleQueryRepository = roleQueryRepository;
            this.mapper = mapper;
        }

        public async Task<ListResponse<FeatureResponse>> Handle(GetFeaturesByRoleQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<FeatureResponse>();

                var role = await roleQueryRepository.GetByIdAsync(request.RoleId, cancellationToken);
                if (role == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RoleNotFound;
                    return response;
                }

                var features = role.RoleFeatures.Select(rf => rf.Feature).ToList();
                response.Items = mapper.Map<List<FeatureResponse>>(features);
                response.IsSuccess = true;
                response.IsPopulated = response.Items.Count > 0;
                response.InformationMessage = InformationMessages.OperationSucceeded;

                return response;

            }, operationName: nameof(Handle));
        }
    }
}


