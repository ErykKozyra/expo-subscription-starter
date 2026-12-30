// Who plays for a tester. Unlike the real range it is written down, because the first screens depend on it too.
import { DEBUG_TOOLS } from '@/config/env';
import { storage } from '@/lib/storage/mmkv';

import { checkAge, pretend, type Age } from '.';

/** phone: nobody pretends. law: an adult where the law wants a consent before anything new. */
export const PEOPLE = {
  phone: null,
  child: { group: 'child', quiet: true },
  teen: { group: 'teen', quiet: false },
  adult: { group: 'adult', quiet: false },
  law: { group: 'adult', quiet: true },
} satisfies Record<string, Age | null>;
export type Person = keyof typeof PEOPLE;

const KEY = 'age-tester';

export function person(): Person {
  const saved = DEBUG_TOOLS ? storage.getString(KEY) : undefined;
  return saved && saved in PEOPLE ? (saved as Person) : 'phone';
}
export function playAs(who: Person) {
  if (!DEBUG_TOOLS) return;
  storage.set(KEY, who);
  pretend(PEOPLE[who]);
}

/** First of all at the start of the app. */
export function startAge() {
  const age = PEOPLE[person()];
  if (age) pretend(age);
  else void checkAge(false);
}
