// Typed analytics events. Values are enums or numbers, never free text or user content.
export type AnalyticsEvents = {
  app_open: undefined;
  onboarding_step_viewed: { step: string; index: number };
  onboarding_answer: { question: string; answer: string };
  onboarding_completed: undefined;
  paywall_shown: { placement: string; offering: string };
  paywall_closed: { placement: string; offering: string };
  purchase_started: { productId: string; isTrial: boolean };
  purchase_completed: { productId: string; isTrial: boolean };
  purchase_failed: { productId: string; isTrial: boolean };
  purchase_cancelled: { productId: string; isTrial: boolean };
  /** Ask to Buy or a bank check: not finished yet, not a failure. */
  purchase_pending: { productId: string; isTrial: boolean };
  restore_completed: { hasEntitlement: boolean };
  trial_reminder_opt_in: undefined;
  /** First core value action. Define per app. */
  activation: undefined;
  review_prompt_requested: undefined;
  export_completed: undefined;
  import_completed: undefined;
  language_changed: { from: string; to: string };
  sign_in_completed: { method: 'apple' | 'email' };
  cloud_backup_completed: undefined;
};

export type AnalyticsEventName = keyof AnalyticsEvents;
