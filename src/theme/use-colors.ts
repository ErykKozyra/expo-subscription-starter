import { useColorScheme } from 'react-native';

import { palette } from './tokens';

/** Token colors for code that cannot use className (status bar, Switch, icons, native props). */
export function useColors() {
  return palette[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
