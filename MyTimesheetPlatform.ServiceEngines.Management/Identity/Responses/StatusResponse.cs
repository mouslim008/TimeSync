using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Identity.Responses;

public class StatusResponse : BaseResponse
{
    public StatusResponse() { }

    public StatusResponse(bool isSuccess, string? message = null)
    {
        IsSuccess = isSuccess;
        if (isSuccess) InformationMessage = message;
        else WarningMessage = message;
    }
}