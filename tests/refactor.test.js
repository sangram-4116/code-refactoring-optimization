const { enrichUserOrdersLegacy } = require('../src/legacy/legacyController');
const { enrichUserOrdersOptimized } = require('../src/controllers/optimizedController');
const { promisifyCallback, aggregateOrdersByUser } = require('../src/utils/asyncHelpers');

describe('Code Refactoring & Optimization Test Suite', () => {
  const sampleUsers = [
    { id: 1, name: 'Alice', active: true },
    { id: 2, name: 'Bob', active: false },
    { id: 3, name: 'Charlie', active: true },
  ];

  const sampleOrders = [
    { id: 101, userId: 1, amount: 50.5, status: 'completed' },
    { id: 102, userId: 1, amount: 25.0, status: 'completed' },
    { id: 103, userId: 1, amount: 100.0, status: 'cancelled' },
    { id: 104, userId: 2, amount: 80.0, status: 'completed' },
  ];

  test('Refactored async controller produces identical output to legacy callback controller', async () => {
    const legacyAsync = promisifyCallback(enrichUserOrdersLegacy);
    const legacyOutput = await legacyAsync(sampleUsers, sampleOrders);
    const optimizedOutput = await enrichUserOrdersOptimized(sampleUsers, sampleOrders);

    expect(optimizedOutput).toEqual(legacyOutput);
    expect(optimizedOutput).toEqual([
      { userId: 1, name: 'Alice', orderCount: 2, totalSpent: 75.5 },
      { userId: 3, name: 'Charlie', orderCount: 0, totalSpent: 0 },
    ]);
  });

  test('Handles invalid input errors cleanly via rejected Promises', async () => {
    await expect(enrichUserOrdersOptimized(null, sampleOrders)).rejects.toThrow(
      'Invalid users dataset'
    );
    await expect(enrichUserOrdersOptimized(sampleUsers, 'invalid')).rejects.toThrow(
      'Invalid orders dataset'
    );
  });

  test('aggregateOrdersByUser groups completed orders in single pass', () => {
    const summaryMap = aggregateOrdersByUser(sampleOrders);
    expect(summaryMap.get(1)).toEqual({ orderCount: 2, totalSpent: 75.5 });
    expect(summaryMap.get(2)).toEqual({ orderCount: 1, totalSpent: 80 });
    expect(summaryMap.has(3)).toBe(false);
  });
});
