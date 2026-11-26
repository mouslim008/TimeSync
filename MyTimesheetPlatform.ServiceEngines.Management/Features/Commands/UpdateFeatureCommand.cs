using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Features.Commands
{
    public class UpdateFeatureCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string? Description { get; set; }

        #endregion Properties
    }

    public class UpdateFeatureHandler : IRequestHandler<UpdateFeatureCommand, ActionResponse>
    {
        #region Fields

        private readonly IFeatureCommandRepository featureCommandRepository;
        private readonly IFeatureQueryRepository featureQueryRepository;

        #endregion Fields

        #region Constructors

        public UpdateFeatureHandler(IFeatureCommandRepository featureCommandRepository, IFeatureQueryRepository featureQueryRepository)
        {
            this.featureCommandRepository = featureCommandRepository;
            this.featureQueryRepository = featureQueryRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(UpdateFeatureCommand request, CancellationToken cancellationToken)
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

                var feature = await featureQueryRepository.GetByIdAsync(request.Id, cancellationToken);
                if (feature.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.FeatureNotFound;
                    return response;
                }

                if (response.IsSuccess)
                {
                    feature!.Update(request.Name, request.Code, request.Description);
                    await featureCommandRepository.UpdateAsync(feature, cancellationToken);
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


