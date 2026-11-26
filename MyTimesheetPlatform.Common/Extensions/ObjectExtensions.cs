namespace MyTimesheetPlatform.Common.Extensions;

public static class ObjectExtensions
{
    public static bool IsNull(this object? obj) => obj == null;

    public static bool IsNotNull(this object? obj) => obj != null;

    public static bool IsNullOrWhiteSpace(this string? value) => string.IsNullOrWhiteSpace(value);
}
