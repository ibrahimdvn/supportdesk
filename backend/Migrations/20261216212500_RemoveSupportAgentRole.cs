using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using SupportTicketSystem.API.Data;

namespace SupportTicketSystem.API.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261216212500_RemoveSupportAgentRole")]
public class RemoveSupportAgentRole : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("UPDATE \"Users\" SET \"Role\" = 0 WHERE \"Role\" = 1");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        throw new NotSupportedException("The previous roles cannot be restored automatically.");
    }
}
