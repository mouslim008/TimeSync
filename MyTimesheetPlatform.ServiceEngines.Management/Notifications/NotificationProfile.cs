using AutoMapper;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.ServiceEngines.Management.Notifications.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Notifications;

public class NotificationProfile : Profile
{
    public NotificationProfile()
    {
        CreateMap<Notification, NotificationResponse>();
    }
}