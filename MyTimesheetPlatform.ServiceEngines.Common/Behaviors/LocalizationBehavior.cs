using MediatR;
using System.Globalization;

namespace MyTimesheetPlatform.ServiceEngines.Common.Behaviors;

public class LocalizationBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        var property = request.GetType().GetProperty("LanguageCode");
        if (property != null)
        {
            var languageCode = property.GetValue(request) as string;
            if (!string.IsNullOrEmpty(languageCode))
            {
                try
                {
                    var culture = new CultureInfo(languageCode);
                    CultureInfo.CurrentCulture = culture;
                    CultureInfo.CurrentUICulture = culture;
                }
                catch
                {
                    // Ignore invalid cultures, keep the header-based or default one
                }
            }
        }

        return await next();
    }
}
