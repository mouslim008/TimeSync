namespace MyTimesheetPlatform.ServiceEngines.Common;

public class ActionResponse : BaseResponse
{
    public Guid Id { get; set; }

    public ActionResponse() { }
    public ActionResponse(Guid id) => Id = id;
}
