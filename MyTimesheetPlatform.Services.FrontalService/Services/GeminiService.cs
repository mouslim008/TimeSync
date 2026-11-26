using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Services.FrontalService.Services;

public class GeminiService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _config;
    private readonly IServiceProvider _serviceProvider;

    public GeminiService(HttpClient httpClient, IConfiguration config, IServiceProvider serviceProvider)
    {
        _httpClient = httpClient;
        _config = config;
        _serviceProvider = serviceProvider;
    }

    public async Task<string> ProcessChatAsync(string userMessage, string language = "en", CancellationToken cancellationToken = default)
    {
        var apiKey = _config["OpenRouter:ApiKey"];
        if (string.IsNullOrEmpty(apiKey)) throw new Exception("OpenRouter API Key is missing in appsettings.");

        var systemPrompt = $"You are the AI assistant for MyTimesheetPlatform. You must strictly limit your answers to the application data (timesheets, validations, projects, tasks, users). If asked about anything else, politely refuse and explain what you can do. Use your tools to fetch data from the database. CRITICAL RULE: The user's UI is currently in language code '{language}'. You MUST answer in the same language as the user's message, defaulting to the UI language '{language}'.";

        var jsonOptions = new JsonSerializerOptions { 
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull
        };

        var messages = new List<object>
        {
            new { role = "system", content = systemPrompt },
            new { role = "user", content = userMessage }
        };

        var emptyParams = new { type = "object", properties = new {} };

        for (int turn = 0; turn < 5; turn++) 
        {
            var payload = new
            {
                model = "google/gemini-2.5-flash",
                max_tokens = 2048,
                messages = messages.ToArray(),
                tools = new[]
                {
                    new { type = "function", function = new { name = "get_recent_timesheets", description = "Obtient les feuilles de temps récentes avec leur statut et les heures totales. À utiliser quand on pose des questions sur l'état général des feuilles de temps.", parameters = emptyParams } },
                    new { type = "function", function = new { name = "get_recent_validations", description = "Obtient la liste de qui a validé ou rejeté les dernières feuilles de temps. À utiliser si on demande 'Qui a validé la dernière feuille de temps ?'.", parameters = emptyParams } },
                    new { type = "function", function = new { name = "get_projects_info", description = "Obtient la liste des projets avec leurs statuts, le budget d'heures (BudgetHours) et les heures réelles enregistrées (LoggedHours). À utiliser quand on pose des questions sur les projets et leurs heures, ou si un projet dépasse son budget.", parameters = emptyParams } },
                    new { type = "function", function = new { name = "get_tasks_info", description = "Obtient la liste des tâches avec le projet associé et les personnes assignées. À utiliser quand on pose des questions sur les tâches et les assignations.", parameters = emptyParams } },
                    new { type = "function", function = new { name = "get_users_info", description = "Obtient la liste des utilisateurs du système avec leur nom et adresse email.", parameters = emptyParams } },
                    new { type = "function", function = new { name = "get_monthly_hours", description = "Obtient le total des heures enregistrées pour le mois en cours. À utiliser quand on demande combien d'heures ont été enregistrées ce mois-ci.", parameters = emptyParams } }
                }
            };

            var requestMessage = new HttpRequestMessage(HttpMethod.Post, "https://openrouter.ai/api/v1/chat/completions");
            requestMessage.Headers.Add("Authorization", $"Bearer {apiKey}");
            requestMessage.Content = new StringContent(JsonSerializer.Serialize(payload, jsonOptions), Encoding.UTF8, "application/json");

            var response = await _httpClient.SendAsync(requestMessage, cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                var err = await response.Content.ReadAsStringAsync();
                throw new Exception($"OpenRouter API error ({response.StatusCode}): {err}");
            }

            var responseString = await response.Content.ReadAsStringAsync();
            using var jsonDoc = JsonDocument.Parse(responseString);
            var root = jsonDoc.RootElement;

            if (!root.TryGetProperty("choices", out var choices) || choices.GetArrayLength() == 0)
            {
                return "Je n'ai pas pu formuler de réponse.";
            }

            var choice = choices[0];
            var message = choice.GetProperty("message");

            if (message.TryGetProperty("tool_calls", out var toolCalls) && toolCalls.GetArrayLength() > 0)
            {
                var toolCall = toolCalls[0];
                var function = toolCall.GetProperty("function");
                var functionName = function.GetProperty("name").GetString();
                var toolCallId = toolCall.GetProperty("id").GetString();
                
                string toolResultData = "";

                using (var scope = _serviceProvider.CreateScope())
                {
                    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationContext>();

                    if (functionName == "get_recent_timesheets")
                    {
                        var timesheets = await dbContext.Timesheets
                            .Include(t => t.User)
                            .OrderByDescending(t => t.TimesheetDate)
                            .Take(10)
                            .Select(t => new { 
                                TimesheetId = t.Id, 
                                Employee = t.User!.FirstName + " " + t.User.LastName, 
                                Status = (int)t.Status == 0 ? "Draft" : (int)t.Status == 1 ? "Pending" : (int)t.Status == 2 ? "Validated" : (int)t.Status == 3 ? "Rejected" : t.Status.ToString(), 
                                t.TotalHours, 
                                t.TimesheetDate 
                            })
                            .ToListAsync();
                        toolResultData = JsonSerializer.Serialize(timesheets);
                    }
                    else if (functionName == "get_recent_validations")
                    {
                        var validations = await (from v in dbContext.Set<Validation>()
                                                 join u in dbContext.Set<User>() on v.ValidatorId equals u.Id
                                                 join ts in dbContext.Set<Timesheet>() on v.TimesheetId equals ts.Id
                                                 join emp in dbContext.Set<User>() on ts.UserId equals emp.Id
                                                 orderby v.ValidationDate descending
                                                 select new { 
                                                     Validator = u.FirstName + " " + u.LastName, 
                                                     EmployeeTimesheet = emp.FirstName + " " + emp.LastName,
                                                     Status = (int)v.Status == 1 ? "Pending" : (int)v.Status == 2 ? "Validated" : (int)v.Status == 3 ? "Rejected" : v.Status.ToString(), 
                                                     v.ValidationDate, 
                                                     v.Comment 
                                                 }).Take(10).ToListAsync();
                        toolResultData = JsonSerializer.Serialize(validations);
                    }
                    else if (functionName == "get_projects_info")
                    {
                        var projects = await dbContext.Projects
                            .Where(p => !p.IsDeleted)
                            .Select(p => new { 
                                p.Name, 
                                p.Code, 
                                p.Description, 
                                p.BudgetHours, 
                                p.Status, 
                                p.IsArchived,
                                LoggedHours = dbContext.TimesheetLines.Where(l => l.Task != null && l.Task.ProjectId == p.Id && !l.IsDeleted).Sum(l => (decimal?)l.WorkedHours) ?? 0
                            })
                            .ToListAsync();
                        toolResultData = JsonSerializer.Serialize(projects);
                    }
                    else if (functionName == "get_monthly_hours")
                    {
                        var startOfMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
                        var totalHours = await dbContext.TimesheetLines
                            .Where(l => l.WorkDate >= startOfMonth && !l.IsDeleted)
                            .SumAsync(l => (decimal?)l.WorkedHours) ?? 0;
                        toolResultData = JsonSerializer.Serialize(new { TotalHoursThisMonth = totalHours });
                    }
                    else if (functionName == "get_tasks_info")
                    {
                        var rawTasks = await dbContext.Tasks
                            .Include(t => t.Project)
                            .Where(t => !t.IsDeleted)
                            .ToListAsync();

                        var tasks = rawTasks.Select(t => {
                            var rawDesc = t.Description ?? "";
                            var emailsPart = rawDesc;
                            if (rawDesc.Contains("|||")) {
                                emailsPart = rawDesc.Split("|||")[1];
                            }
                            var assignees = "None";
                            if (emailsPart != "UNASSIGNED" && emailsPart.Contains("@")) {
                                assignees = emailsPart;
                            } else if (emailsPart != "UNASSIGNED") {
                                assignees = "Project Contributors";
                            }
                            
                            return new { t.Name, ProjectName = t.Project != null ? t.Project.Name : "N/A", t.EstimatedHours, t.Status, AssignedTo = assignees };
                        });
                        toolResultData = JsonSerializer.Serialize(tasks);
                    }
                    else if (functionName == "get_users_info")
                    {
                        var users = await dbContext.Users
                            .Select(u => new { FullName = u.FirstName + " " + u.LastName, u.Email, u.IsActive })
                            .ToListAsync();
                        toolResultData = JsonSerializer.Serialize(users);
                    }
                }

                string messageContent = message.TryGetProperty("content", out var c) && c.ValueKind == JsonValueKind.String ? c.GetString() : null;
                messages.Add(new 
                { 
                    role = "assistant", 
                    content = messageContent,
                    tool_calls = new[] 
                    { 
                        new { id = toolCallId, type = "function", function = new { name = functionName, arguments = function.GetProperty("arguments").GetString() } } 
                    } 
                });
                
                messages.Add(new 
                { 
                    role = "tool", 
                    tool_call_id = toolCallId, 
                    content = toolResultData 
                });
            }
            else if (message.TryGetProperty("content", out var contentElement) && contentElement.ValueKind == JsonValueKind.String)
            {
                return contentElement.GetString() ?? "";
            }
            else
            {
                return "Je n'ai pas compris la réponse du modèle.";
            }
        }

        return "La conversation a dépassé la limite de tours sans formuler de réponse finale.";
    }
}
