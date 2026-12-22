import { canAddItem, FREE_ITEMS } from '../limit';

test('free stops at the limit, Pro never does', () => {
  expect(canAddItem(FREE_ITEMS - 1, false)).toBe(true);
  expect(canAddItem(FREE_ITEMS, false)).toBe(false);
  expect(canAddItem(FREE_ITEMS + 5, false)).toBe(false); // Pro ended with more items than the free plan holds
  expect(canAddItem(FREE_ITEMS + 5, true)).toBe(true);
});
