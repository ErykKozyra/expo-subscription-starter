import type { ComponentType } from 'react';

/**
 * Extra debug sections registered by features (purchases, notifications, analytics, auth).
 * Keeps the debug screen free of imports from optional modules.
 */
export const debugSections: ComponentType[] = [];

export function registerDebugSection(section: ComponentType) {
  if (!debugSections.includes(section)) debugSections.push(section);
}
