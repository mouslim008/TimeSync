using MediatR;
using Serilog;
using System.Diagnostics;

namespace MyTimesheetPlatform.ServiceEngines.Common.Behaviors;

public class LoggingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly ILogger _logger;

    public LoggingBehavior()
    {
        _logger = Log.ForContext<LoggingBehavior<TRequest, TResponse>>();
    }

    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        var requestName = typeof(TRequest).Name;
        var timer = new Stopwatch();

        _logger.Information("Executing request {RequestName}", requestName);
        timer.Start();

        var response = await next();

        timer.Stop();
        _logger.Information("Executed request {RequestName} in {Elapsed}ms", requestName, timer.ElapsedMilliseconds);

        return response;
    }
}
