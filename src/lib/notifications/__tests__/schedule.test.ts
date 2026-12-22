import * as Notifications from 'expo-notifications';

import { scheduleNotification } from '..';

jest.mock('expo-notifications', () => ({
  AndroidImportance: {},
  SchedulableTriggerInputTypes: { MONTHLY: 'monthly' },
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => ''),
}));

test('a monthly notification takes one repeating slot', async () => {
  await scheduleNotification({ id: 'rent', title: 'notifications.testTitle', body: 'notifications.testBody', trigger: { type: 'monthly', day: 1, hour: 9, minute: 30 } });
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
    expect.objectContaining({ identifier: 'rent', trigger: expect.objectContaining({ type: 'monthly', day: 1, hour: 9, minute: 30 }) }),
  );
});
