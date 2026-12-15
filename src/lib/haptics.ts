// Thin wrapper over expo-haptics: one place to switch haptics off or change them. Failures are ignored
// (devices without a haptic engine, the simulator).
import * as Haptics from 'expo-haptics';

const run = (action: () => Promise<void>) => void action().catch(() => undefined);

export const haptics = {
  /** A choice changed: a plan, an option. */
  selection: () => run(() => Haptics.selectionAsync()),
  /** Something worked: a purchase, a restore, a backup. */
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** Something needs attention. */
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
