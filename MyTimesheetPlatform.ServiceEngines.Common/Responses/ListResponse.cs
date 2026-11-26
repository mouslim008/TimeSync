namespace MyTimesheetPlatform.ServiceEngines.Common;

public class ListResponse<T> : BaseResponse
{
    public List<T> Items { get; set; } = new List<T>();
    public int TotalCount { get; set; }
}
