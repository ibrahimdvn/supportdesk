const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const backend = path.resolve(__dirname, '..');

async function availablePort() {
  const server = net.createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return port;
}

test('ticket access, assignment and administrator-granted permissions', { timeout: 60000 }, async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'supportdesk-test-'));
  const database = path.join(directory, 'test.db');
  const port = await availablePort();
  const base = `http://127.0.0.1:${port}/api`;
  let server;
  let logs = '';

  async function startServer() {
    server = spawn('dotnet', [path.join(backend, 'bin', 'Debug', 'net10.0', 'SupportTicketSystem.API.dll'), '--urls', `http://127.0.0.1:${port}`], {
      cwd: backend,
      env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development', ConnectionStrings__DefaultConnection: `Data Source=${database}` },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    server.stdout.on('data', data => { logs = (logs + data).slice(-20000); });
    server.stderr.on('data', data => { logs = (logs + data).slice(-20000); });
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline) {
      if (server.exitCode !== null) throw new Error(`API exited: ${logs}`);
      try {
        const response = await fetch(`http://127.0.0.1:${port}/openapi/v1.json`);
        if (response.ok) return;
      } catch {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    throw new Error(`API failed to start: ${logs}`);
  }

  async function stopServer() {
    if (server && server.exitCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
  }

  async function request(method, route, token, body, expected = 200) {
    const response = await fetch(base + route, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const text = await response.text();
    assert.equal(response.status, expected, `${method} ${route}: ${text}`);
    return text ? JSON.parse(text) : null;
  }

  try {
    await startServer();
    const admin = await request('POST', '/auth/login', null, { email: 'admin', password: '123456' });
    const creator = await request('POST', '/auth/register', null, { name: 'Creator', email: 'creator@example.invalid', password: 'creatorPass123' });
    const assignee = await request('POST', '/auth/register', null, { name: 'Assignee', email: 'assignee@example.invalid', password: 'assigneePass456' });
    const other = await request('POST', '/auth/register', null, { name: 'Other', email: 'other@example.invalid', password: 'otherPass789' });
    const ticket = await request('POST', '/tickets', creator.token, { title: 'Printer', description: 'Needs help', priority: 'Medium', category: 'Hardware' }, 201);
    const route = `/tickets/${ticket.id}`;

    assert((await request('GET', '/tickets', creator.token)).some(item => item.id === ticket.id));
    await request('GET', route, assignee.token, undefined, 403);
    await request('POST', `${route}/comments`, assignee.token, { content: 'Not allowed' }, 403);
    await request('PUT', route, creator.token, { status: 'Resolved' }, 403);
    await request('PUT', route, creator.token, { priority: 'High' }, 403);
    const assigned = await request('PUT', route, admin.token, { status: 'InProgress', assignedToId: assignee.user.id });
    assert.equal(assigned.assignedTo.id, assignee.user.id);
    assert((await request('GET', '/tickets', assignee.token)).some(item => item.id === ticket.id));
    await request('GET', route, other.token, undefined, 403);
    await request('PUT', route, assignee.token, { status: 'Resolved' }, 403);

    const permissions = { change_status: true, change_priority: true, assign_agent: true };
    await request('PUT', `/users/${assignee.user.id}/permissions`, admin.token, permissions);
    await stopServer();
    await startServer();
    assert.equal((await request('GET', '/users/me/permissions', assignee.token)).change_status, true);
    const changed = await request('PUT', route, assignee.token, { status: 'Resolved', priority: 'High', assignedToId: other.user.id });
    assert.equal(changed.status, 'Resolved');
    assert.equal(changed.priority, 'High');
    assert.equal(changed.assignedTo.id, other.user.id);
    await request('GET', route, assignee.token, undefined, 403);
    await request('GET', route, other.token);

    await request('PUT', `/users/${assignee.user.id}/permissions`, admin.token, { ...permissions, view_all_tickets: true, create_ticket: false });
    assert((await request('GET', '/tickets', assignee.token)).some(item => item.id === ticket.id));
    await request('POST', '/tickets', assignee.token, { title: 'Blocked', description: 'Blocked' }, 403);
    await request('PUT', route, assignee.token, { assignedToId: 999999 }, 400);
    assert.equal((await request('PUT', route, assignee.token, { assignedToId: null })).assignedTo, null);
    await request('GET', route, other.token, undefined, 403);
    await request('PUT', `/users/${assignee.user.id}/permissions`, assignee.token, { view_all_tickets: true }, 403);
    await request('PUT', `/users/${assignee.user.id}/permissions`, admin.token, { manage_settings: true }, 400);
    await request('PUT', `/users/${assignee.user.id}/permissions`, admin.token, { change_status: false, view_all_tickets: true });
    await request('PUT', route, assignee.token, { status: 'Open' }, 403);
    await request('PUT', `/users/${assignee.user.id}`, admin.token, { role: 'SupportAgent' }, 400);
    await request('PUT', `/users/${assignee.user.id}`, admin.token, { role: '1' }, 400);
    await request('PUT', `/users/${assignee.user.id}`, admin.token, { role: 'Admin' });
    await request('GET', '/users/me/permissions', assignee.token, undefined, 401);
    const promoted = await request('POST', '/auth/login', null, { email: 'assignee@example.invalid', password: 'assigneePass456' });
    assert.equal(promoted.user.role, 'Admin');
    assert(Object.values(await request('GET', '/users/me/permissions', promoted.token)).every(Boolean));
    await request('PUT', `/users/${assignee.user.id}/permissions`, admin.token, { create_ticket: false }, 400);

    await stopServer();
    const db = new DatabaseSync(database);
    try {
      db.prepare('UPDATE Users SET Role = 1 WHERE Id = ?').run(other.user.id);
      db.prepare('DELETE FROM "__EFMigrationsHistory" WHERE "MigrationId" = ?').run('20261216212500_RemoveSupportAgentRole');
    } finally {
      db.close();
    }
    await startServer();
    const converted = await request('POST', '/auth/login', null, { email: 'other@example.invalid', password: 'otherPass789' });
    assert.equal(converted.user.role, 'Employee');
    const convertedPermissions = await request('GET', '/users/me/permissions', converted.token);
    assert.equal(convertedPermissions.create_ticket, true);
    assert.equal(convertedPermissions.view_all_tickets, false);
    assert.equal((await request('GET', '/tickets', creator.token))[0].id, ticket.id);

    await request('POST', `${route}/comments`, admin.token, { content: 'Comment on deleted ticket' });
    const retained = await request('POST', '/tickets', converted.token, { title: 'Retained', description: 'Retained ticket' }, 201);
    await request('PUT', `/tickets/${retained.id}`, admin.token, { assignedToId: creator.user.id });
    await request('POST', `/tickets/${retained.id}/comments`, creator.token, { content: 'Deleted user comment' });
    await request('POST', `/tickets/${retained.id}/comments`, converted.token, { content: 'Retained comment' });
    await request('DELETE', `/users/${creator.user.id}`, converted.token, undefined, 403);
    await request('DELETE', `/users/${admin.user.id}`, admin.token, undefined, 400);
    await request('DELETE', `/users/${creator.user.id}`, admin.token, undefined, 204);
    await request('GET', route, admin.token, undefined, 404);
    const survivingTicket = await request('GET', `/tickets/${retained.id}`, admin.token);
    assert.equal(survivingTicket.assignedTo, null);
    const survivingComments = await request('GET', `/tickets/${retained.id}/comments`, admin.token);
    assert.deepEqual(survivingComments.map(comment => comment.content), ['Retained comment']);
    await request('GET', '/users/me/permissions', creator.token, undefined, 401);
  } finally {
    await stopServer();
    for (const suffix of ['', '-wal', '-shm']) {
      const file = database + suffix;
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    fs.rmdirSync(directory);
  }
});
