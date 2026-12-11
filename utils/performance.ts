import { type APIRequestContext, expect } from '@playwright/test';

export async function measureResponseTimes(
  request: APIRequestContext,
  url: string,
  requestCount: number,
  warmUp: boolean = false
): Promise<number[]> {
  const responseTimes: number[] = [];

  if (warmUp) {
    const warmUpResponse = await request.get(url);
    expect(warmUpResponse.status()).toBe(200);
  }

  for (let i = 0; i < requestCount; i++) {
    const startTime = performance.now();
    const response = await request.get(url);
    const responseTime = performance.now() - startTime;

    expect(response.status()).toBe(200);

    responseTimes.push(responseTime);
  }

  return responseTimes;
}

export function calculatePerformanceMetrics(responseTimes: number[]): {
  averageTime: number;
  minTime: number;
  maxTime: number;
  p95Time: number;
} {
  if (responseTimes.length === 0) {
    throw new Error('responseTimes must not be empty');
  }

  const averageTime =
    responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;

  const sortedTimes = [...responseTimes].sort((a, b) => a - b);
  const minTime = sortedTimes[0];
  const maxTime = sortedTimes[sortedTimes.length - 1];
  const p95Index = Math.ceil(0.95 * sortedTimes.length) - 1;
  const p95Time = sortedTimes[p95Index];

  return {
    averageTime,
    minTime,
    maxTime,
    p95Time,
  };
}
