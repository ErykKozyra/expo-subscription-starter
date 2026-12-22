import type { Screen } from 'e2e';

import { FREE_ITEMS } from '../src/features/items/limit';
import { expect, test } from './fixtures';
import { buyMockPlan, closePaywall, completeOnboarding } from './helpers';

async function addItem(screen: Screen, title: string) {
  await screen.getByTestId('home-new-item').fill(title);
  await screen.getByTestId('home-add').tap();
  await expect(screen.getByText(title)).toBeVisible();
}

// The example home screen (src/features/items). Delete this test together with that folder.
test('the free limit leads to the paywall, and a purchase lifts it', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await closePaywall({ screen });

  for (let n = 1; n <= FREE_ITEMS; n++) await addItem(screen, `Item ${n}`);
  await expect(screen.getByTestId('home-lock')).toBeVisible();
  await expect(screen.getByTestId('home-new-item')).toBeHidden();

  await screen.getByTestId('home-lock-upgrade').tap();
  await expect(screen.getByTestId('paywall-code')).toBeVisible();
  await buyMockPlan({ screen });
  await expect(screen.getByTestId('home-badge-pro')).toBeVisible();
  await addItem(screen, `Item ${FREE_ITEMS + 1}`);
});
