import { test, expect } from '../../fixtures/api-fixtures';
import {
  measureResponseTimes,
  calculatePerformanceMetrics,
} from '../../utils/performance';

test('GET /users - performance criteria', { tag: '@performance' }, async ({ request }) => {
  const responseTimes = await measureResponseTimes(request, '/users', 10);
  const { averageTime, minTime, maxTime } = calculatePerformanceMetrics(responseTimes);

  console.log(`Average: ${averageTime.toFixed(1)}ms`);
  console.log(`Min: ${minTime.toFixed(1)}ms`);
  console.log(`Max: ${maxTime.toFixed(1)}ms`);

  expect(averageTime).toBeLessThan(500);
  expect(maxTime).toBeLessThan(1000);
});
