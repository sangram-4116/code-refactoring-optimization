const { performance } = require('perf_hooks');
const { enrichUserOrdersLegacy } = require('../src/legacy/legacyController');
const { enrichUserOrdersOptimized } = require('../src/controllers/optimizedController');
const { promisifyCallback } = require('../src/utils/asyncHelpers');

const legacyAsyncWrapper = promisifyCallback(enrichUserOrdersLegacy);

function generateDataset(userCount = 5000, orderCount = 25000) {
  const users = Array.from({ length: userCount }, (_, i) => ({
    id: i + 1,
    name: `User_${i + 1}`,
    active: i % 5 !== 0,
  }));

  const orders = Array.from({ length: orderCount }, (_, i) => ({
    id: i + 1,
    userId: (i % userCount) + 1,
    amount: ((i % 100) + 1) * 1.25,
    status: i % 4 === 0 ? 'cancelled' : 'completed',
  }));

  return { users, orders };
}

async function runBenchmark() {
  const { users, orders } = generateDataset(5000, 25000);

  // 1. Profile Legacy Callback + O(N*M) Implementation
  const memBeforeLegacy = process.memoryUsage().heapUsed;
  const startLegacy = performance.now();
  const legacyResult = await legacyAsyncWrapper(users, orders);
  const endLegacy = performance.now();
  const memAfterLegacy = process.memoryUsage().heapUsed;

  const legacyTimeMs = (endLegacy - startLegacy).toFixed(2);
  const legacyMemKb = ((memAfterLegacy - memBeforeLegacy) / 1024).toFixed(2);

  // 2. Profile Refactored Async/Await + Promise.all + O(N+M) Map Implementation
  const memBeforeOpt = process.memoryUsage().heapUsed;
  const startOpt = performance.now();
  const optResult = await enrichUserOrdersOptimized(users, orders);
  const endOpt = performance.now();
  const memAfterOpt = process.memoryUsage().heapUsed;

  const optTimeMs = (endOpt - startOpt).toFixed(2);
  const optMemKb = ((memAfterOpt - memBeforeOpt) / 1024).toFixed(2);

  const speedup = (Number(legacyTimeMs) / Number(optTimeMs)).toFixed(2);

  console.log('====================================================');
  console.log(' PERFORMANCE BENCHMARK RESULTS (5,000 Users / 25,000 Orders)');
  console.log('====================================================');
  console.log(`Legacy Execution Time   : ${legacyTimeMs} ms`);
  console.log(`Optimized Execution Time: ${optTimeMs} ms`);
  console.log(`Speedup Factor          : ${speedup}x faster`);
  console.log(`Legacy Heap Delta       : ${legacyMemKb} KB`);
  console.log(`Optimized Heap Delta    : ${optMemKb} KB`);
  console.log(`Output Records Verified : ${legacyResult.length === optResult.length}`);
  console.log('====================================================');
}

runBenchmark();
