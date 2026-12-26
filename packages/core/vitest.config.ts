import { defineConfig } from 'vitest/config';

// Suites run side by side, and the heaviest tests pass five seconds there.
export default defineConfig({ test: { testTimeout: 20_000 } });
