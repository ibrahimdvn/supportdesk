using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SupportTicketSystem.API.Data;
using SupportTicketSystem.API.DTOs;
using SupportTicketSystem.API.Models;
using SupportTicketSystem.API.Services;

namespace SupportTicketSystem.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;

    public UsersController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetUsers()
    {
        var users = await _context.Users
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Role = u.Role.ToString()
            })
            .ToListAsync();

        return Ok(users);
    }

    [HttpGet("me/permissions")]
    public async Task<ActionResult<Dictionary<string, bool>>> GetMyPermissions()
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.FindAsync(id);
        if (user == null) return Unauthorized();
        return Ok(TicketPermissions.GetEffective(user));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("{id:int}/permissions")]
    public async Task<ActionResult<Dictionary<string, bool>>> GetPermissions(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();
        return Ok(TicketPermissions.GetOverrides(user));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}/permissions")]
    public async Task<IActionResult> UpdatePermissions(int id, [FromBody] Dictionary<string, bool> permissions)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();
        if (user.Role == Role.Admin) return BadRequest(new { message = "Administrator permissions cannot be changed." });
        if (permissions.Keys.Any(key => !TicketPermissions.Keys.Contains(key)))
            return BadRequest(new { message = "Unknown permission." });

        user.PermissionOverrides = JsonSerializer.Serialize(permissions);
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return Ok(TicketPermissions.GetOverrides(user));
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound("User not found");
        if (id == int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!))
            return BadRequest(new { message = "You cannot delete your own account." });

        await using var transaction = await _context.Database.BeginTransactionAsync();
        await _context.Tickets.Where(ticket => ticket.CreatedById == id).ExecuteDeleteAsync();
        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        await transaction.CommitAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUser(int id, UpdateUserDto updateDto)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound("User not found");

        if (updateDto.Role != null && updateDto.Role != nameof(Role.Employee) && updateDto.Role != nameof(Role.Admin))
            return BadRequest(new { message = "Invalid role." });

        if (!string.IsNullOrEmpty(updateDto.Name)) user.Name = updateDto.Name;
        if (!string.IsNullOrEmpty(updateDto.Email)) user.Email = updateDto.Email;
        if (updateDto.Role != null && Enum.TryParse<Role>(updateDto.Role, out var role))
        {
            user.Role = role;
        }

        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return Ok();
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("update-settings")]
    public async Task<IActionResult> UpdateAdminSettings(UpdateAdminDto updateAdminDto)
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var admin = await _context.Users.FirstOrDefaultAsync(u => u.Id == id && u.Role == Role.Admin);
        if (admin == null) return NotFound("Admin user not found");

        var usernameLower = updateAdminDto.Username.ToLower();
        if (await _context.Users.AnyAsync(u => u.Id != admin.Id && u.Email.ToLower() == usernameLower))
        {
            return BadRequest(new { message = "This username/email is already taken by another account." });
        }

        if (!string.IsNullOrEmpty(updateAdminDto.NewPassword))
        {
            var allUsers = await _context.Users.ToListAsync();
            foreach (var user in allUsers)
            {
                if (BCrypt.Net.BCrypt.Verify(updateAdminDto.NewPassword, user.PasswordHash))
                {
                    if (user.Id == admin.Id)
                    {
                        return BadRequest(new { message = "New password cannot be the same as your current password." });
                    }
                    else
                    {
                        return BadRequest(new { message = "This password is already in use by another account. Please choose a unique password." });
                    }
                }
            }
            admin.PasswordHash = BCrypt.Net.BCrypt.HashPassword(updateAdminDto.NewPassword);
        }

        admin.Email = updateAdminDto.Username;
        admin.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Admin settings updated successfully" });
    }
}
