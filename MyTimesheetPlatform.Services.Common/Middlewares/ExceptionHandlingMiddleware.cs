using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Localization;
using Microsoft.Extensions.Logging;
using System.Net;
using System.Text.Json;
using MyTimesheetPlatform.Common.Resources;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.Services.Common.Middlewares;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private readonly IStringLocalizer<SharedResource> _localizer;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger, IStringLocalizer<SharedResource> localizer)
    {
        _next = next;
        _logger = logger;
        _localizer = localizer;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        _logger.LogError(exception, "An unhandled exception has occurred.");

        var response = new ActionResponse
        {
            IsSuccess = false,
            ErrorMessage = Translate("InternalServerError") ?? "An internal server error occurred."
        };

        var statusCode = HttpStatusCode.InternalServerError;

        if (exception is ValidationException validationException)
        {
            statusCode = HttpStatusCode.BadRequest;
            response.ErrorMessage = Translate("ValidationFailed") ?? "Validation failed.";
            response.WarningMessage = string.Join("; ", validationException.Errors.Select(e => Translate(e.ErrorMessage) ?? e.ErrorMessage));
        }
        else if (exception is UnauthorizedAccessException)
        {
            statusCode = HttpStatusCode.Unauthorized;
            response.ErrorMessage = Translate("UnauthorizedAccess") ?? "Unauthorized access.";
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var result = JsonSerializer.Serialize(response);
        return context.Response.WriteAsync(result);
    }

    private string? Translate(string key)
    {
        if (string.IsNullOrEmpty(key)) return key;
        var localized = _localizer[key];
        return localized.ResourceNotFound ? key : localized.Value;
    }
}
