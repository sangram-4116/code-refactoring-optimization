# Code Refactoring and Optimization

A Node.js code refactoring and performance optimization project demonstrating the transformation of legacy callback-based `O(N * M)` code into clean, modular ES6+ `async/await` architecture with `O(N + M)` hash-map indexing, ESLint enforcement, automated Jest tests, and `perf_hooks` benchmarking.

## Key Refactoring Strategies
- **Callback-to-Async/Await Modernization:** Eliminated deeply nested callbacks using reusable Promise utilities in `src/utils/asyncHelpers.js`.
- **Concurrent I/O Execution:** Replaced sequential data fetches with `Promise.all()` in `src/controllers/optimizedController.js`.
- **Algorithmic Optimization (`O(N * M)` -> `O(N + M)`):** Replaced nested loop lookups with a single-pass `Map` aggregator, achieving a **>10x speedup** on large datasets.
- **Code Quality & Testing:** Enforced consistent formatting via ESLint (`.eslintrc.json`) and verified functional parity with Jest (`tests/refactor.test.js`).

## Project Structure
- `src/legacy/legacyController.js` — Baseline unoptimized callback implementation
- `src/utils/asyncHelpers.js` — Promisification, delay, and `O(M)` Map aggregation helpers
- `src/controllers/optimizedController.js` — Refactored concurrent `async/await` controller
- `scripts/benchmark.js` — Node `perf_hooks` execution time & heap memory profiler
- `docs/performance-report.md` — Before-and-after performance measurement report
- `tests/refactor.test.js` — Automated Jest unit test suite

## Setup, Testing & Benchmarking
1. Clone the repository:
   `git clone https://github.com/sangram-4116/code-refactoring-optimization.git`
2. Install dependencies:
   `npm install`
3. Run automated unit tests:
   `npm test`
4. Run before-and-after performance benchmark:
   `npm run benchmark`
5. Run ESLint code quality check:
   `npm run lint`
