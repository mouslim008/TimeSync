using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Notifications.Commands;

public class BroadcastNotificationCommand : BaseRequest<ActionResponse>
{
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "Info";
    public string? ActionLink { get; set; }
}

public class BroadcastNotificationHandler : IRequestHandler<BroadcastNotificationCommand, ActionResponse>
{
    private readonly INotificationCommandRepository _notificationCommandRepository;
    private readonly IUserQueryRepository _userQueryRepository;

    public BroadcastNotificationHandler(INotificationCommandRepository notificationCommandRepository, IUserQueryRepository userQueryRepository)
    {
        _notificationCommandRepository = notificationCommandRepository;
        _userQueryRepository = userQueryRepository;
    }

    public async Task<ActionResponse> Handle(BroadcastNotificationCommand request, CancellationToken cancellationToken)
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

            if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Message))
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            if (response.IsSuccess)
            {
                var allUsers = await _userQueryRepository.GetAllAsync(cancellationToken);
                
                // Send to all non-deleted users
                var recipients = allUsers.Where(u => !u.IsDeleted).ToList();
                
                foreach (var recipient in recipients)
                {
                    var notification = new Notification
                    {
                        UserId = recipient.Id,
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
                    await _notificationCommandRepository.AddAsync(notification, cancellationToken);
                }
                await _notificationCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.IsPopulated = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
            }

            return response;
        }, operationName: nameof(Handle));
    }
}