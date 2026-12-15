// Shared test setup. Import `test` and `expect` from here, never from the engine packages directly.
import { test as base } from '@e2e-dev/mobile';

export { expect } from 'e2e';

export const test = base.extend<object, { installBuild: void }>({
  // Installs the E2E build once per device, before the first test of the worker.
  installBuild: [
    async ({ device }, use) => {
      await device.installApp();
      await use();
    },
    { scope: 'worker', auto: true },
  ],
});
