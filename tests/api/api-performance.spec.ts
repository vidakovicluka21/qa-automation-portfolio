import { test, expect } from '../../fixtures/api-fixtures';

test('GET - API should respond within 2000ms', { tag: '@performance' }, async ({ request }) => {
  const startTime = performance.now();
  const response = await request.get('/posts/1');
  const responseTime = performance.now() - startTime;

  console.log(`Response time: ${responseTime.toFixed(1)}ms`);

  expect(response.status()).toBe(200);
  expect(responseTime).toBeLessThan(2000);
});

test('GET - average API response time', { tag: '@performance' }, async ({ request }) => {
  const responseTimes: number[] = [];

  const warmUpResponse = await request.get('/posts/1');
  expect(warmUpResponse.status()).toBe(200);

  for (let i = 0; i < 20; i++) {
    const startTime = performance.now();
    const response = await request.get('/posts/1');
    const responseTime = performance.now() - startTime;

    expect(response.status()).toBe(200);
    responseTimes.push(responseTime);
  }

  const averageTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
  const sortedTimes = [...responseTimes].sort((a, b) => a - b);
  const minTime = sortedTimes[0];
  const maxTime = sortedTimes[sortedTimes.length - 1];
  const p95Index = Math.ceil(0.95 * sortedTimes.length) - 1;
  const p95Time = sortedTimes[p95Index];

  console.log(`Average: ${averageTime.toFixed(1)}ms`);
  console.log(`Min: ${minTime.toFixed(1)}ms`);
  console.log(`Max: ${maxTime.toFixed(1)}ms`);
  console.log(`P95: ${p95Time.toFixed(1)}ms`);

  expect(averageTime).toBeLessThan(250);
  expect(maxTime).toBeLessThan(1000);
  expect(p95Time).toBeLessThan(300);
});
