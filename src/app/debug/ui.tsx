import { DEBUG_TOOLS } from '@/config/env';

// eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require keeps the gallery out of the release render path
export default DEBUG_TOOLS ? require('@/features/debug/UiGallery').UiGallery : () => null;
