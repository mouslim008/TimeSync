using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Primitives;

namespace MyTimesheetPlatform.Services.Common.Middlewares;

public class CorrelationIdMiddleware(RequestDelegate next)
{
    private const string CorrelationIdHeader = "X-Correlation-ID";

    public async Task InvokeAsync(HttpContext context)
    {
        if (context.Request.Headers.TryGetValue(CorrelationIdHeader, out StringValues correlationId))
        {
            context.Items["CorrelationId"] = correlationId.ToString();
        }
        else
        {
            var newCorrelationId = Guid.NewGuid().ToString();
            context.Items["CorrelationId"] = newCorrelationId;
            context.Response.Headers.Append(CorrelationIdHeader, newCorrelationId);
        }

        await next(context);
    }
}
