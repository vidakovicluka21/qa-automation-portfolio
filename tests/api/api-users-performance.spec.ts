import { test, expect } from '../../fixtures/api-fixtures';

test('GET /users - performance criteria', { tag: '@performance' }, async ({ request }) => {
  const responseTimes: number[] = [];

  for (let i = 0; i < 10; i++) {
    const startTime = performance.now();
    const response = await request.get('/users');
    const responseTime = performance.now() - startTime;

    expect(response.status()).toBe(200);
    responseTimes.push(responseTime);
  }

  const averageTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
  const minTime = Math.min(...responseTimes);
  const maxTime = Math.max(...responseTimes);

  console.log(`Average: ${averageTime.toFixed(1)}ms`);
  console.log(`Min: ${minTime.toFixed(1)}ms`);
  console.log(`Max: ${maxTime.toFixed(1)}ms`);

  expect(averageTime).toBeLessThan(500);
  expect(maxTime).toBeLessThan(1000);
});
