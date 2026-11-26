using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Localization;
using MyTimesheetPlatform.Common.Resources;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.Services.Common.Filters;

public class ResponseLocalizationFilter(IStringLocalizer<SharedResource> localizer) : IAsyncResultFilter
{
    public async Task OnResultExecutionAsync(ResultExecutingContext context, ResultExecutionDelegate next)
    {
        if (context.Result is ObjectResult objectResult && objectResult.Value is BaseResponse response)
        {
            if (!string.IsNullOrEmpty(response.WarningMessage))
            {
                response.WarningMessage = Translate(response.WarningMessage);
            }

            if (!string.IsNullOrEmpty(response.InformationMessage))
            {
                response.InformationMessage = Translate(response.InformationMessage);
            }

            if (!string.IsNullOrEmpty(response.ErrorMessage))
            {
                response.ErrorMessage = Translate(response.ErrorMessage);
            }
        }

        await next();
    }

    private string Translate(string key)
    {
        // On essaie de traduire. Si la clé n'existe pas en tant que ressource, 
        // le localizer retourne généralement la clé elle-même.
        var localized = localizer[key];
        return localized.ResourceNotFound ? key : localized.Value;
    }
}
