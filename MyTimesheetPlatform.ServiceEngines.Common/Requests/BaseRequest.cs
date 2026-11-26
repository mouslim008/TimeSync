using MediatR;

namespace MyTimesheetPlatform.ServiceEngines.Common;

public abstract class BaseRequest<TResponse> : IRequest<TResponse>
{
    #region Constructors

    protected BaseRequest()
    {
    }

    #endregion Constructors

    #region Properties

    public string LanguageCode { get; set; } = string.Empty;

    public string CallingChannelCode { get; set; } = string.Empty;

    public string CallerId { get; set; } = string.Empty;

    #endregion Properties
}
