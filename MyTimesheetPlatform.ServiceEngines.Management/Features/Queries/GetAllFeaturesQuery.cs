using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Features.Queries
{
    public class GetAllFeaturesQuery : BaseRequest<ListResponse<FeatureResponse>>
    {
        public GetAllFeaturesQuery() { }
    }

    public class GetAllFeaturesHandler : IRequestHandler<GetAllFeaturesQuery, ListResponse<FeatureResponse>>
    {
        #region Fields

        private readonly IFeatureQueryRepository featureQueryRepository;
        private readonly IMapper mapper;

        #endregion Fields

        #region Constructors

        public GetAllFeaturesHandler(IFeatureQueryRepository featureQueryRepository, IMapper mapper)
        {
            this.featureQueryRepository = featureQueryRepository;
            this.mapper = mapper;
        }

        #endregion Constructors

        #region Methods

        public async Task<ListResponse<FeatureResponse>> Handle(GetAllFeaturesQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<FeatureResponse>();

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
                    var features = await featureQueryRepository.GetAllAsync(cancellationToken);
                    response.Items = mapper.Map<List<FeatureResponse>>(features);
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

