// Legacy unoptimized implementation with nested callbacks and O(N^2) lookups

function fetchUsersCallback(users, callback) {
  setTimeout(() => {
    if (!Array.isArray(users)) {
      return callback(new Error('Invalid users dataset'));
    }
    callback(null, users);
  }, 15);
}

function fetchOrdersCallback(orders, callback) {
  setTimeout(() => {
    if (!Array.isArray(orders)) {
      return callback(new Error('Invalid orders dataset'));
    }
    callback(null, orders);
  }, 15);
}

function enrichUserOrdersLegacy(users, orders, callback) {
  fetchUsersCallback(users, function (userErr, userList) {
    if (userErr) {
      return callback(userErr);
    }

    fetchOrdersCallback(orders, function (orderErr, orderList) {
      if (orderErr) {
        return callback(orderErr);
      }

      try {
        const results = [];
        // O(N * M) nested loop bottleneck
        for (let i = 0; i < userList.length; i++) {
          const user = userList[i];
          if (!user.active) continue;

          let totalSpent = 0;
          let orderCount = 0;

          for (let j = 0; j < orderList.length; j++) {
            if (orderList[j].userId === user.id && orderList[j].status === 'completed') {
              totalSpent += orderList[j].amount;
              orderCount++;
            }
          }

          results.push({
            userId: user.id,
            name: user.name,
            orderCount: orderCount,
            totalSpent: Number(totalSpent.toFixed(2)),
          });
        }

        callback(null, results);
      } catch (err) {
        callback(err);
      }
    });
  });
}

module.exports = { enrichUserOrdersLegacy };
