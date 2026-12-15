import { DEBUG_TOOLS } from '@/config/env';

// The debug screen only exists in dev and E2E builds. Release builds never render it.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require keeps the screen out of the release render path
export default DEBUG_TOOLS ? require('@/features/debug/DebugScreen').DebugScreen : () => null;
