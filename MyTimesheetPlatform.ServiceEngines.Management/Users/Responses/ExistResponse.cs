using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

public class ExistResponse : BaseResponse
{
    public bool Exists { get; set; }

    public ExistResponse() { }
    public ExistResponse(bool exists)
    {
        Exists = exists;
        IsPopulated = exists;
    }
}