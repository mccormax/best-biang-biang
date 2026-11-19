import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp } from './helpers.js';

describe('GET /api/health', () => {
  it('responds 204 No Content when the API is up', async () => {
    const res = await request(createTestApp().app).get('/api/health');

    expect(res.status).toBe(204);
    expect(res.text).toBe('');
  });
});
