// Is Pro unlocked, and how to sell it. Features ask here, never the subscription store: this also knows that
// paywallMode 'off' unlocks everything.
import { router } from 'expo-router';

import { features } from '@/config/app';
import { isActiveNow, useSubscription } from '@/lib/purchases';

const unlocked = (active: boolean) => features.paywallMode === 'off' || active;

export const usePro = (): boolean => unlocked(useSubscription().active);

/** The answer of usePro() outside React. */
export const isProNow = (): boolean => unlocked(isActiveNow());

/** A locked feature was tapped. */
export const openPaywall = () => router.push('/upgrade?placement=feature_gate');
