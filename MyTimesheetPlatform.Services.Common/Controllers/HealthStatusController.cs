using Microsoft.AspNetCore.Mvc;

namespace MyTimesheetPlatform.Services.Common.Controllers;

[ApiController]
[Route("health-status")]
[ApiExplorerSettings(IgnoreApi = true)]
public class HealthStatusController : ControllerBase
{
    [HttpGet]
    public IActionResult GetStatus()
    {
        var html = @"<!DOCTYPE html>
<html lang=""en"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>Service Health Dashboard</title>
    <link href=""https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600&display=swap"" rel=""stylesheet"">
    <style>
        :root {
            --primary: #6366f1;
            --success: #10b981;
            --warning: #f59e0b;
            --danger: #ef4444;
            --bg: #0f172a;
        }
        body {
            font-family: 'Outfit', sans-serif;
            background-color: var(--bg);
            color: white;
            margin: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            overflow: hidden;
        }
        .container {
            background: rgba(30, 41, 59, 0.7);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            padding: 40px;
            width: 90%;
            max-width: 600px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            animation: fadeIn 0.8s ease-out;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        h1 { font-weight: 600; margin-bottom: 8px; font-size: 2rem; color: #fff; }
        .subtitle { color: #94a3b8; margin-bottom: 32px; font-weight: 300; }
        .status-card {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 16px;
            padding: 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
            transition: all 0.3s ease;
        }
        .status-card:hover { background: rgba(255, 255, 255, 0.08); transform: scale(1.02); }
        .badge {
            padding: 6px 16px;
            border-radius: 999px;
            font-weight: 600;
            font-size: 0.875rem;
            text-transform: uppercase;
        }
        .badge.healthy { background: rgba(16, 185, 129, 0.2); color: var(--success); border: 1px solid var(--success); }
        .badge.unhealthy { background: rgba(239, 68, 68, 0.2); color: var(--danger); border: 1px solid var(--danger); }
        .loader {
            width: 48px;
            height: 48px;
            border: 5px solid #FFF;
            border-bottom-color: var(--primary);
            border-radius: 50%;
            display: inline-block;
            box-sizing: border-box;
            animation: rotation 1s linear infinite;
        }
        @keyframes rotation { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .footer { margin-top: 32px; font-size: 0.75rem; color: #64748b; text-align: center; }
    </style>
</head>
<body>
    <div class=""container"" id=""dashboard"">
        <h1>System Health</h1>
        <p class=""subtitle"">Real-time status of industrialized services.</p>
        <div id=""content"">
            <div style=""text-align:center; padding: 40px;"">
                <span class=""loader""></span>
                <p>Probing services...</p>
            </div>
        </div>
        <div class=""footer"">Premium Reliable Solution &bull; DevOps Console v1.0</div>
    </div>

    <script>
        async function fetchHealth() {
            try {
                const response = await fetch('/health');
                const status = response.ok ? 'Healthy' : 'Unhealthy';
                const colorClass = response.ok ? 'healthy' : 'unhealthy';
                
                document.getElementById('content').innerHTML = `
                    <div class=""status-card"">
                        <div>
                            <div style=""font-weight: 600; font-size: 1.1rem;"">API Service</div>
                            <div style=""color: #94a3b8; font-size: 0.9rem;"">Main application lifecycle</div>
                        </div>
                        <span class=""badge ${colorClass}"">${status}</span>
                    </div>
                    <div class=""status-card"">
                        <div>
                            <div style=""font-weight: 600; font-size: 1.1rem;"">Infrastructure</div>
                            <div style=""color: #94a3b8; font-size: 0.9rem;"">Database & Cache connectivity</div>
                        </div>
                        <span class=""badge ${colorClass}"">${status}</span>
                    </div>
                `;
            } catch (err) {
                document.getElementById('content').innerHTML = `<div class=""status-card"" style=""border: 1px solid var(--danger);"">Error reaching health endpoint.</div>`;
            }
        }
        fetchHealth();
        setInterval(fetchHealth, 10000);
    </script>
</body>
</html>";
        return Content(html, "text/html");
    }
}
