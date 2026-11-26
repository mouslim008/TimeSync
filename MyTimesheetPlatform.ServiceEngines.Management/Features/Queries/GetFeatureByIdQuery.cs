using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Features.Queries
{
    public class GetFeatureByIdQuery : BaseRequest<FeatureResponse>
    {
        #region Properties

        public Guid Id { get; set; }

        #endregion Properties

        #region Constructors

        public GetFeatureByIdQuery() { }
        public GetFeatureByIdQuery(Guid id) => Id = id;

        #endregion Constructors
    }

    public class GetFeatureByIdHandler : IRequestHandler<GetFeatureByIdQuery, FeatureResponse>
    {
        #region Fields

        private readonly IFeatureQueryRepository featureQueryRepository;
        private readonly IMapper mapper;

        #endregion Fields

        #region Constructors

        public GetFeatureByIdHandler(IFeatureQueryRepository featureQueryRepository, IMapper mapper)
        {
            this.featureQueryRepository = featureQueryRepository;
            this.mapper = mapper;
        }

        #endregion Constructors

        #region Methods

        public async Task<FeatureResponse> Handle(GetFeatureByIdQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new FeatureResponse();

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

                var feature = await featureQueryRepository.GetByIdAsync(request.Id, cancellationToken);

                if (feature.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.FeatureNotFound;
                    return response;
                }

                if (response.IsSuccess)
                {
                    mapper.Map(feature, response);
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


