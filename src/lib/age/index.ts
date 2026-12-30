// How old the player roughly is, and only where a law wants us to know. The iPhone decides where that is: everywhere else it
// says no, nothing is asked and nothing changes. The range stays in memory: it is never saved and never sent. iOS remembers
// the answer, so the app asks the phone again at every start.
import {
  getRequiredRegulatoryFeaturesAsync,
  isEligibleForAgeFeaturesAsync,
  requestAgeRangeAsync,
  type AgeRangeRegulatoryFeature,
  type AgeRangeResponse,
} from 'expo-age-range';
import { create } from 'zustand';

import { app } from '@/config/app';
import { storage } from '@/lib/storage/mmkv';

/** unknown: no such law here, or the phone has not answered. Everything then works as if this file did not exist. */
export type AgeGroup = 'unknown' | 'child' | 'teen' | 'adult';
/**
 * quiet: nothing new is on sale. A child plays, or the law wants a consent or a notice before anything new. For a moment after
 * the start too, until the phone has answered.
 */
export type Age = { group: AgeGroup; quiet: boolean };
type Rules = AgeRangeRegulatoryFeature[] | null;

const USUAL: Age = { group: 'unknown', quiet: false };
/** The phone has not said a word yet. */
const WAITING: Age = { group: 'unknown', quiet: true };
export const useAge = create<Age>(() => WAITING);

/** Only the lower end counts, because a law may cut the ranges in other places than we ask for. */
export function groupOf({ lowerBound, upperBound }: Pick<AgeRangeResponse, 'lowerBound' | 'upperBound'>): AgeGroup {
  if (lowerBound === null && upperBound === null) return 'unknown';
  if (lowerBound === null || lowerBound < 13) return 'child';
  return lowerBound < 18 ? 'teen' : 'adult';
}

/** null: there is a law, but the phone cannot say what it wants, so the careful answer. */
export const isQuiet = (group: AgeGroup, rules: Rules) =>
  group === 'child' || rules === null || rules.some((rule) => rule.startsWith('significantAppChange'));

const SAID_NO = 'age-said-no';
const PATIENCE = 3_000;
/** The phone has answered, so there is nothing more to ask until the next start. */
let done = false;
/** A window of iOS is on the screen and waits for the player. */
let asking = false;
let line: Promise<void> = Promise.resolve();

async function read(mayAsk: boolean) {
  if (done) return;
  if ((await isEligibleForAgeFeaturesAsync()) !== true) {
    done = true;
    return useAge.setState(USUAL);
  }
  const rules = await getRequiredRegulatoryFeaturesAsync().catch(() => null);
  if (done) return;
  const quiet = isQuiet('unknown', rules);
  // Where sharing is required, the phone answers by itself. Elsewhere iOS may ask the player first.
  const silent = !!rules?.includes('declaredAgeRangeRequired');
  if (!silent && (!mayAsk || storage.getString(SAID_NO) === app.marketingVersion)) return useAge.setState({ quiet });
  asking = !silent;
  useAge.setState({ quiet: true });
  try {
    const group = groupOf(await requestAgeRangeAsync({ threshold1: 13, threshold2: 18 }));
    if (done) return;
    done = true;
    useAge.setState({ group, quiet: isQuiet(group, rules) });
  } catch (error) {
    if (done) return;
    useAge.setState({ quiet });
    // The player does not want to share it: one question per version is enough. Anything else is tried again at the next call.
    if ((error as { code?: string }).code !== 'ERR_AGE_RANGE_USER_DECLINED') return;
    done = true;
    storage.set(SAID_NO, app.marketingVersion);
  } finally {
    asking = false;
  }
}

/** A phone that says nothing, or only an error, holds nobody up: everything is as usual until it does answer. */
const giveUp = () => {
  if (useAge.getState() === WAITING) useAge.setState(USUAL);
};

/**
 * mayAsk: false right at the start, true once the tutorial is over. Calls wait for each other, and one that changes nothing
 * costs nothing.
 */
export function checkAge(mayAsk: boolean): Promise<void> {
  const timer = setTimeout(giveUp, PATIENCE);
  line = line
    .then(() => read(mayAsk))
    .catch(giveUp)
    .finally(() => clearTimeout(timer));
  return line;
}

/**
 * For whatever cannot start before: the ads, the question about statistics. It never opens a window of iOS, but it waits for
 * one as long as it is open. A phone that says nothing gets three seconds.
 */
export async function ageSoon(): Promise<Age> {
  const answer = checkAge(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([answer, new Promise((resolve) => (timer = setTimeout(resolve, PATIENCE)))]);
  clearTimeout(timer);
  if (asking) await answer;
  return useAge.getState();
}

/** For testers and the E2E tests: from now on somebody of this age plays. null: the phone decides again. */
export function pretend(age: Age | null) {
  done = age !== null;
  useAge.setState(age ?? USUAL);
  if (!age) void checkAge(true);
}
