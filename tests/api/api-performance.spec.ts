import { test, expect } from '../../fixtures/api-fixtures';
import {
  measureResponseTimes,
  calculatePerformanceMetrics,
} from '../../utils/performance';

test('GET - API should respond within 2000ms', { tag: '@performance' }, async ({ request }) => {
  const startTime = performance.now();
  const response = await request.get('/posts/1');
  const responseTime = performance.now() - startTime;

  console.log(`Response time: ${responseTime.toFixed(1)}ms`);

  expect(response.status()).toBe(200);
  expect(responseTime).toBeLessThan(2000);
});

test('GET - average API response time', { tag: '@performance' }, async ({ request }) => {
  const responseTimes = await measureResponseTimes(request, '/posts/1', 20, true);
  const { averageTime, minTime, maxTime, p95Time } =
    calculatePerformanceMetrics(responseTimes);

  console.log(`Average: ${averageTime.toFixed(1)}ms`);
  console.log(`Min: ${minTime.toFixed(1)}ms`);
  console.log(`Max: ${maxTime.toFixed(1)}ms`);
  console.log(`P95: ${p95Time.toFixed(1)}ms`);

  expect(averageTime).toBeLessThan(250);
  expect(maxTime).toBeLessThan(1000);
  expect(p95Time).toBeLessThan(300);
});
