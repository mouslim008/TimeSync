using Microsoft.Extensions.Logging;

namespace MyTimesheetPlatform.ServiceEngines.Common;

public static class ExecutionHelper
{
    public static async Task<TResponse> Proceed<TResponse>(
        Func<Task<TResponse>> action,
        ILogger? logger = null,
        string? operationName = null) where TResponse : BaseResponse, new()
    {
        var operation = operationName ?? "UnknownOperation";
        try
        {
            logger?.LogDebug("Starting operation: {OperationName}", operation);
            var result = await action();
            logger?.LogDebug("Completed operation: {OperationName}", operation);
            return result;
        }
        catch (Exception ex)
        {
            logger?.LogError(ex, "Error in operation: {OperationName}", operation);
            return new TResponse
            {
                IsSuccess = false,
                ErrorMessage = ex.Message
            };
        }
    }
}
