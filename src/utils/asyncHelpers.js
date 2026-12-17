/**
 * Converts a Node-style error-first callback function into a Promise-returning function.
 * @param {Function} fn - Callback-based function
 * @returns {Function} Promisified async function
 */
function promisifyCallback(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn(...args, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  };
}

/**
 * Asynchronous delay helper using Promises instead of nested setTimeouts.
 * @param {number} ms - Milliseconds to wait
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Groups and aggregates completed orders by userId in O(M) single pass using a Map.
 * Eliminates O(N * M) nested loop bottlenecks.
 * @param {Array<Object>} orders
 * @returns {Map<string|number, { orderCount: number, totalSpent: number }>}
 */
function aggregateOrdersByUser(orders) {
  const orderSummaryMap = new Map();

  for (const order of orders) {
    if (order.status !== 'completed') continue;

    const existing = orderSummaryMap.get(order.userId) || {
      orderCount: 0,
      totalSpent: 0,
    };

    existing.orderCount += 1;
    existing.totalSpent += order.amount;
    orderSummaryMap.set(order.userId, existing);
  }

  return orderSummaryMap;
}

module.exports = {
  promisifyCallback,
  delay,
  aggregateOrdersByUser,
};
