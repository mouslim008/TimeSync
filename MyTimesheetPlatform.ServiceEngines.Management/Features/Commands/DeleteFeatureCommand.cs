using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Features.Commands
{
    public class DeleteFeatureCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public Guid Id { get; set; }

        #endregion Properties

        #region Constructors

        public DeleteFeatureCommand() { }
        public DeleteFeatureCommand(Guid id) => Id = id;

        #endregion Constructors
    }

    public class DeleteFeatureHandler : IRequestHandler<DeleteFeatureCommand, ActionResponse>
    {
        #region Fields

        private readonly IFeatureCommandRepository featureCommandRepository;
        private readonly IFeatureQueryRepository featureQueryRepository;

        #endregion Fields

        #region Constructors

        public DeleteFeatureHandler(IFeatureCommandRepository featureCommandRepository, IFeatureQueryRepository featureQueryRepository)
        {
            this.featureCommandRepository = featureCommandRepository;
            this.featureQueryRepository = featureQueryRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(DeleteFeatureCommand request, CancellationToken cancellationToken)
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
                    await featureCommandRepository.DeleteAsync(feature!, cancellationToken);
                    await featureCommandRepository.SaveAsync(cancellationToken);

                    response.Id = feature!.Id;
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


