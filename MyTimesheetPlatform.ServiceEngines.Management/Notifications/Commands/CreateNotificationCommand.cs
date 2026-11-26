using MediatR;
using Serilog;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Notifications.Commands;

public class CreateNotificationCommand : BaseRequest<ActionResponse>
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "Info";
    public string? ActionLink { get; set; }
}

public class CreateNotificationHandler : IRequestHandler<CreateNotificationCommand, ActionResponse>
{
    private readonly INotificationCommandRepository _notificationCommandRepository;

    public CreateNotificationHandler(INotificationCommandRepository notificationCommandRepository)
    {
        _notificationCommandRepository = notificationCommandRepository;
    }

    public async Task<ActionResponse> Handle(CreateNotificationCommand request, CancellationToken cancellationToken)
    {
        Log.Information("CreateNotificationHandler called for UserId: {UserId}, Title: {Title}", request.UserId, request.Title);
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ActionResponse();

            if (request.IsNull())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                Log.Warning("CreateNotificationHandler: Request is null");
                return response;
            }

            if (request.UserId == Guid.Empty || string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Message))
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                Log.Warning("CreateNotificationHandler: Missing required fields");
                return response;
            }

            if (response.IsSuccess)
            {
                var notification = new Notification
                {
                    UserId = request.UserId,
                    Title = request.Title,
                    Message = request.Message,
                    Type = request.Type,
                    IsRead = false,
                    ReadDate = null,
                    ActionLink = request.ActionLink,
                    IsDeleted = false,
                    CreationDate = DateTime.UtcNow,
                    ModificationDate = DateTime.UtcNow
                };
                Log.Information("Adding notification to database: {NotificationId}", notification.Id);
                await _notificationCommandRepository.AddAsync(notification, cancellationToken);
                await _notificationCommandRepository.SaveAsync(cancellationToken);
                Log.Information("Notification saved successfully: {NotificationId}", notification.Id);

                response.Id = notification.Id;
                response.IsSuccess = true;
                response.IsPopulated = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
            }

            return response;
        }, operationName: nameof(Handle));
    }
}