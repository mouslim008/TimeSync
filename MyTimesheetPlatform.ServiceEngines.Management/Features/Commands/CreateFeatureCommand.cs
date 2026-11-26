using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Features.Commands
{
    public class CreateFeatureCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string? Description { get; set; }

        #endregion Properties
    }

    public class CreateFeatureHandler : IRequestHandler<CreateFeatureCommand, ActionResponse>
    {
        #region Fields

        private readonly IFeatureCommandRepository featureCommandRepository;
        private readonly IFeatureQueryRepository featureQueryRepository;

        #endregion Fields

        #region Constructors

        public CreateFeatureHandler(IFeatureCommandRepository featureCommandRepository, IFeatureQueryRepository featureQueryRepository)
        {
            this.featureCommandRepository = featureCommandRepository;
            this.featureQueryRepository = featureQueryRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(CreateFeatureCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ActionResponse();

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

                if (string.IsNullOrWhiteSpace(request.Code))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.FeatureCodeRequired;
                    return response;
                }

                var existing = await featureQueryRepository.GetByCodeAsync(request.Code, cancellationToken);
                if (existing != null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.FeatureCodeAlreadyInUse;
                    return response;
                }

                if (response.IsSuccess)
                {
                    var feature = Feature.Create(request.Name, request.Code, request.Description);
                    await featureCommandRepository.AddAsync(feature, cancellationToken);
                    await featureCommandRepository.SaveAsync(cancellationToken);

                    response.Id = feature.Id;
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


