FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["nuget.config", "."]
COPY ["MyTimesheetPlatform.Services.FrontalService/MyTimesheetPlatform.Services.FrontalService.csproj", "MyTimesheetPlatform.Services.FrontalService/"]
COPY ["MyTimesheetPlatform.ServiceEngines.Management/MyTimesheetPlatform.ServiceEngines.Management.csproj", "MyTimesheetPlatform.ServiceEngines.Management/"]
COPY ["MyTimesheetPlatform.ServiceEngines.Common/MyTimesheetPlatform.ServiceEngines.Common.csproj", "MyTimesheetPlatform.ServiceEngines.Common/"]
COPY ["MyTimesheetPlatform.Services.Common/MyTimesheetPlatform.Services.Common.csproj", "MyTimesheetPlatform.Services.Common/"]
COPY ["MyTimesheetPlatform.Domains.Management/MyTimesheetPlatform.Domains.Management.csproj", "MyTimesheetPlatform.Domains.Management/"]
COPY ["MyTimesheetPlatform.Domains.Common/MyTimesheetPlatform.Domains.Common.csproj", "MyTimesheetPlatform.Domains.Common/"]
COPY ["MyTimesheetPlatform.Infrastructures.Management/MyTimesheetPlatform.Infrastructures.Management.csproj", "MyTimesheetPlatform.Infrastructures.Management/"]
COPY ["MyTimesheetPlatform.Infrastructures.Common/MyTimesheetPlatform.Infrastructures.Common.csproj", "MyTimesheetPlatform.Infrastructures.Common/"]
COPY ["MyTimesheetPlatform.Contexts.Management/MyTimesheetPlatform.Contexts.Management.csproj", "MyTimesheetPlatform.Contexts.Management/"]
COPY ["MyTimesheetPlatform.Common/MyTimesheetPlatform.Common.csproj", "MyTimesheetPlatform.Common/"]
RUN dotnet restore "MyTimesheetPlatform.Services.FrontalService/MyTimesheetPlatform.Services.FrontalService.csproj"
COPY . .
RUN dotnet publish "MyTimesheetPlatform.Services.FrontalService/MyTimesheetPlatform.Services.FrontalService.csproj" -c Release -o /app/publish --no-restore

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "MyTimesheetPlatform.Services.FrontalService.dll"]
