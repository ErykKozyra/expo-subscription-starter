/** Items the free plan holds. Items saved while Pro was active stay when it ends; only adding stops. */
export const FREE_ITEMS = 3;

export const canAddItem = (count: number, isPro: boolean): boolean => isPro || count < FREE_ITEMS;
