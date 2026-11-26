using AutoMapper;
using MediatR;
using Serilog;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Notifications.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Notifications.Queries;

public class GetNotificationsByUserIdQuery : BaseRequest<ListResponse<NotificationResponse>>
{
    public Guid UserId { get; set; }
}

public class GetNotificationsByUserIdHandler : IRequestHandler<GetNotificationsByUserIdQuery, ListResponse<NotificationResponse>>
{
    private readonly INotificationQueryRepository _notificationQueryRepository;
    private readonly IMapper _mapper;

    public GetNotificationsByUserIdHandler(INotificationQueryRepository notificationQueryRepository, IMapper mapper)
    {
        _notificationQueryRepository = notificationQueryRepository;
        _mapper = mapper;
    }

    public async Task<ListResponse<NotificationResponse>> Handle(GetNotificationsByUserIdQuery request, CancellationToken cancellationToken)
    {
        Log.Information("GetNotificationsByUserIdHandler called for UserId: {UserId}", request.UserId);
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ListResponse<NotificationResponse>();

            if (request.IsNull())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                Log.Warning("GetNotificationsByUserIdHandler: Request is null");
                return response;
            }

            if (request.UserId == Guid.Empty)
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                Log.Warning("GetNotificationsByUserIdHandler: UserId is empty");
                return response;
            }

            if (response.IsSuccess)
            {
                var allNotifications = await _notificationQueryRepository.GetAllAsync(cancellationToken);
                Log.Information("Total notifications in DB: {Count}", allNotifications.Count());
                var userNotifications = allNotifications.Where(n => n.UserId == request.UserId && !n.IsDeleted)
                                                       .OrderByDescending(n => n.CreationDate)
                                                       .ToList();
                Log.Information("Notifications found for user {UserId}: {Count}", request.UserId, userNotifications.Count);
                response.Items = _mapper.Map<List<NotificationResponse>>(userNotifications);
                response.IsSuccess = true;
                response.IsPopulated = response.Items.Count > 0;
                response.InformationMessage = InformationMessages.OperationSucceeded;
            }

            return response;
        }, operationName: nameof(Handle));
    }
}