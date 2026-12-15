import { expect, test } from './fixtures';
import { anyLanguage, buyMockPlan, completeOnboarding, openSettings } from './helpers';

// The system Files picker is out of reach of the e2e driver. In E2E builds the debug screen has
// "Import last export", which reads the newest export from Documents through the same import path
// (validation, upgraders, confirmation, replace). The picker flow stays covered by unit tests and a manual check.
test('export, change data, import the last export: data is restored', async ({ app, screen }) => {
  await app.clearState();
  await completeOnboarding({ screen });
  await buyMockPlan({ screen });

  // Export with an empty database. The share sheet is a system view: dismiss it by tapping outside.
  await openSettings({ screen });
  await screen.scrollUntilVisible(screen.getByTestId('settings-export'));
  await screen.getByTestId('settings-export').tap();
  await expect(screen.getByTestId('PopoverDismissRegion')).toBeVisible();
  await screen.getByTestId('PopoverDismissRegion').tap();

  // Change the data.
  await screen.scrollUntilVisible(screen.getByTestId('settings-debug'));
  await screen.getByTestId('settings-debug').tap();
  await screen.scrollUntilVisible(screen.getByTestId('debug-db-add'));
  await screen.getByTestId('debug-db-add').tap();
  await screen.getByTestId('debug-db-add').tap();
  await expect(screen.getByTestId('debug-db-count')).toHaveAccessibleName(/, 2$/);

  // Import the export: the confirmation dialog, then the data is replaced and the live list refreshes.
  await screen.scrollUntilVisible(screen.getByTestId('debug-import-last-export'));
  await screen.getByTestId('debug-import-last-export').tap();
  await screen.getByLabel(anyLanguage('backup.importConfirm')).first().tap();
  await screen.getByLabel(anyLanguage('common.ok')).first().tap();
  await expect(screen.getByTestId('debug-db-count')).toHaveAccessibleName(/, 0$/);
});
