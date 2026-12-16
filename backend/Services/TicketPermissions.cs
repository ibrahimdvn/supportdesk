using System.Text.Json;
using SupportTicketSystem.API.Models;

namespace SupportTicketSystem.API.Services;

public static class TicketPermissions
{
    public const string Create = "create_ticket";
    public const string ViewAll = "view_all_tickets";
    public const string ChangeStatus = "change_status";
    public const string ChangePriority = "change_priority";
    public const string Assign = "assign_agent";

    public static readonly string[] Keys = [Create, ViewAll, ChangeStatus, ChangePriority, Assign];

    public static Dictionary<string, bool> GetOverrides(User user) =>
        JsonSerializer.Deserialize<Dictionary<string, bool>>(user.PermissionOverrides)
        ?? throw new InvalidOperationException("Invalid stored permissions");

    public static Dictionary<string, bool> GetEffective(User user)
    {
        var overrides = GetOverrides(user);
        return Keys.ToDictionary(key => key, key =>
            user.Role == Role.Admin ||
            (overrides.TryGetValue(key, out var allowed)
                ? allowed
                : key == Create));
    }

    public static bool CanView(Ticket ticket, User user, Dictionary<string, bool> permissions) =>
        permissions[ViewAll] || ticket.CreatedById == user.Id || ticket.AssignedToId == user.Id;
}
