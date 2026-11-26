using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Notifications.Commands;

public class MarkNotificationAsReadCommand : BaseRequest<ActionResponse>
{
    public Guid NotificationId { get; set; }
}

public class MarkNotificationAsReadHandler : IRequestHandler<MarkNotificationAsReadCommand, ActionResponse>
{
    private readonly INotificationCommandRepository _notificationCommandRepository;
    private readonly INotificationQueryRepository _notificationQueryRepository;

    public MarkNotificationAsReadHandler(INotificationCommandRepository notificationCommandRepository, INotificationQueryRepository notificationQueryRepository)
    {
        _notificationCommandRepository = notificationCommandRepository;
        _notificationQueryRepository = notificationQueryRepository;
    }

    public async Task<ActionResponse> Handle(MarkNotificationAsReadCommand request, CancellationToken cancellationToken)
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

            if (request.NotificationId == Guid.Empty)
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            if (response.IsSuccess)
            {
                var notification = await _notificationQueryRepository.GetByIdAsync(request.NotificationId, cancellationToken);
                if (notification != null && !notification.IsDeleted)
                {
                    notification.IsRead = true;
                    notification.ReadDate = DateTime.UtcNow;
                    notification.ModificationDate = DateTime.UtcNow;
                    await _notificationCommandRepository.SaveAsync(cancellationToken);

                    response.Id = notification.Id;
                    response.IsSuccess = true;
                    response.IsPopulated = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }
                else
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                }
            }

            return response;
        }, operationName: nameof(Handle));
    }
}