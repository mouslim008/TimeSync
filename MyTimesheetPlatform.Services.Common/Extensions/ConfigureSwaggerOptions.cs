using Asp.Versioning.ApiExplorer;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace MyTimesheetPlatform.Services.Common.Extensions;

public class ConfigureSwaggerOptions(
    IApiVersionDescriptionProvider provider,
    IOptions<SwaggerTitleOptions> titleOptions) : IConfigureOptions<SwaggerGenOptions>
{
    public void Configure(SwaggerGenOptions options)
    {
        foreach (var description in provider.ApiVersionDescriptions)
        {
            options.SwaggerDoc(description.GroupName, CreateInfoForApiVersion(description));
        }

        // Include XML documentation
        try
        {
            var entryAssembly = System.Reflection.Assembly.GetEntryAssembly()?.GetName().Name;
            var xmlPaths = new List<string>();

            if (!string.IsNullOrEmpty(entryAssembly))
                xmlPaths.Add(Path.Combine(AppContext.BaseDirectory, $"{entryAssembly}.xml"));

            xmlPaths.Add(Path.Combine(AppContext.BaseDirectory, "MyTimesheetPlatform.Services.Common.xml"));

            foreach (var xmlPath in xmlPaths)
            {
                if (File.Exists(xmlPath))
                {
                    options.IncludeXmlComments(xmlPath);
                }
            }
        }
        catch (Exception)
        {
            // Fail gracefully to keep Swagger UI working if XML documentation is missing or locked
        }

        options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Name = "Authorization",
            In = ParameterLocation.Header,
            Type = SecuritySchemeType.Http,
            Scheme = "Bearer",
            Description = "Enter only your valid JWT token."
        });

        options.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference { Id = "Bearer", Type = ReferenceType.SecurityScheme }
                },
                Array.Empty<string>()
            }
        });
    }

    private OpenApiInfo CreateInfoForApiVersion(ApiVersionDescription description)
    {
        var info = new OpenApiInfo
        {
            Title = $"Enterprise Solution API [{titleOptions.Value.Title}]",
            Version = description.ApiVersion.ToString(),
            //Description = "A production-ready Industrialized Architecture template (Clean Architecture, DDD).",
            //Contact = new OpenApiContact
            //{
            //    Name = "Corporate Support",
            //    Email = "support@corporate.internal"
            //},
            //License = new OpenApiLicense
            //{
            //    Name = "Commercial License",
            //    Url = new Uri("https://corporate.internal/license")
            //}
        };

        if (description.IsDeprecated)
        {
            info.Description += " **This API version has been deprecated.**";
        }

        return info;
    }
}
