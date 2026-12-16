namespace SupportTicketSystem.API.Models;

public enum Role
{
    Employee = 0,
    Admin = 2
}

public enum TicketPriority
{
    Low,
    Medium,
    High,
    Critical
}

public enum TicketStatus
{
    Open,
    InProgress,
    Resolved,
    Closed
}
