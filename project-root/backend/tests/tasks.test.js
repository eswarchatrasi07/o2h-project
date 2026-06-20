const request = require('supertest');
const fs = require('fs');
const path = require('path');

const dbFile = path.join(__dirname, '..', 'data', 'db.json');

// Reset the DB file before tests run so tests are deterministic
beforeAll(() => {
  fs.writeFileSync(dbFile, JSON.stringify({ tasks: [], users: [] }, null, 2));
});

afterAll(() => {
  fs.writeFileSync(dbFile, JSON.stringify({ tasks: [], users: [] }, null, 2));
});

const app = require('../app');

describe('Task API', () => {
  let createdTaskId;

  test('GET /tasks returns an empty list initially', async () => {
    const res = await request(app).get('/tasks');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  test('POST /tasks fails validation when title is missing', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ description: 'This description is definitely long enough.' });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toContain('Title is required.');
  });

  test('POST /tasks fails validation when description is too short', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'Short desc task', description: 'Too short' });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors.join(' ')).toMatch(/at least 20 characters/);
  });

  test('POST /tasks creates a task with valid data', async () => {
    const res = await request(app).post('/tasks').send({
      title: 'Build Login Page',
      description: 'Create a responsive login page with validation.',
      status: 'Pending',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('Build Login Page');
    expect(res.body.status).toBe('Pending');
    expect(res.body.id).toBeDefined();
    createdTaskId = res.body.id;
  });

  test('GET /tasks returns the created task', async () => {
    const res = await request(app).get('/tasks');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].id).toBe(createdTaskId);
  });

  test('GET /tasks/:id returns a single task', async () => {
    const res = await request(app).get(`/tasks/${createdTaskId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(createdTaskId);
  });

  test('GET /tasks/:id returns 404 for unknown id', async () => {
    const res = await request(app).get('/tasks/does-not-exist');
    expect(res.statusCode).toBe(404);
  });

  test('PUT /tasks/:id updates the task status to Completed', async () => {
    const res = await request(app)
      .put(`/tasks/${createdTaskId}`)
      .send({ status: 'Completed' });
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('Completed');
  });

  test('PUT /tasks/:id rejects an invalid status', async () => {
    const res = await request(app)
      .put(`/tasks/${createdTaskId}`)
      .send({ status: 'NotARealStatus' });
    expect(res.statusCode).toBe(400);
  });

  test('GET /tasks?status=Completed filters correctly', async () => {
    const res = await request(app).get('/tasks').query({ status: 'Completed' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].status).toBe('Completed');
  });

  test('GET /tasks/stats returns correct counts', async () => {
    const res = await request(app).get('/tasks/stats');
    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.completed).toBe(1);
    expect(res.body.pending).toBe(0);
  });

  test('DELETE /tasks/:id removes the task', async () => {
    const res = await request(app).delete(`/tasks/${createdTaskId}`);
    expect(res.statusCode).toBe(200);

    const after = await request(app).get(`/tasks/${createdTaskId}`);
    expect(after.statusCode).toBe(404);
  });

  test('DELETE /tasks/:id returns 404 for already-deleted task', async () => {
    const res = await request(app).delete(`/tasks/${createdTaskId}`);
    expect(res.statusCode).toBe(404);
  });
});

describe('Auth API', () => {
  const credentials = { name: 'Test User', email: 'test@example.com', password: 'secret123' };

  test('POST /auth/register creates a new user and returns a token', async () => {
    const res = await request(app).post('/auth/register').send(credentials);
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(credentials.email);
    expect(res.body.user.password).toBeUndefined();
  });

  test('POST /auth/register rejects duplicate email', async () => {
    const res = await request(app).post('/auth/register').send(credentials);
    expect(res.statusCode).toBe(409);
  });

  test('POST /auth/login succeeds with correct credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: credentials.email, password: credentials.password });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('POST /auth/login fails with wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: credentials.email, password: 'wrongpassword' });
    expect(res.statusCode).toBe(401);
  });

  test('GET /auth/me requires a valid token', async () => {
    const noAuth = await request(app).get('/auth/me');
    expect(noAuth.statusCode).toBe(401);

    const login = await request(app)
      .post('/auth/login')
      .send({ email: credentials.email, password: credentials.password });

    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe(credentials.email);
  });
});
