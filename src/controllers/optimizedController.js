const { delay, aggregateOrdersByUser } = require('../utils/asyncHelpers');

/**
 * Simulates non-blocking async user fetch.
 */
async function fetchUsersAsync(users) {
  await delay(15);
  if (!Array.isArray(users)) {
    throw new Error('Invalid users dataset');
  }
  return users;
}

/**
 * Simulates non-blocking async order fetch.
 */
async function fetchOrdersAsync(orders) {
  await delay(15);
  if (!Array.isArray(orders)) {
    throw new Error('Invalid orders dataset');
  }
  return orders;
}

/**
 * Refactored controller using concurrent Promise.all and O(N + M) Map indexing.
 * @param {Array<Object>} users
 * @param {Array<Object>} orders
 * @returns {Promise<Array<Object>>}
 */
async function enrichUserOrdersOptimized(users, orders) {
  // Execute independent I/O operations concurrently instead of sequentially
  const [userList, orderList] = await Promise.all([
    fetchUsersAsync(users),
    fetchOrdersAsync(orders),
  ]);

  // Pre-aggregate orders in O(M) time
  const orderSummaryMap = aggregateOrdersByUser(orderList);

  // Build active user summaries in O(N) time
  const results = [];
  for (const user of userList) {
    if (!user.active) continue;

    const summary = orderSummaryMap.get(user.id) || {
      orderCount: 0,
      totalSpent: 0,
    };

    results.push({
      userId: user.id,
      name: user.name,
      orderCount: summary.orderCount,
      totalSpent: Number(summary.totalSpent.toFixed(2)),
    });
  }

  return results;
}

module.exports = {
  fetchUsersAsync,
  fetchOrdersAsync,
  enrichUserOrdersOptimized,
};
