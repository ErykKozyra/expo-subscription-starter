// System-screen layer: native grouped forms built with Expo UI (SwiftUI on iOS, Jetpack Compose
// on Android). Screens use only these wrappers, so the React Native fallback below can replace
// Expo UI in one place if a platform or a test tool cannot see inside the native views.
import { FieldGroup, Host, Icon, ListItem as NativeListItem, Picker, Row, Spacer, Switch, Text as NativeText } from '@expo/ui';
import { Fragment, type ReactNode } from 'react';
import { useColorScheme, View } from 'react-native';

import { ListItem, ListSection } from '@/components/ui/list-item';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useColors } from '@/theme/use-colors';

/**
 * true renders the React Native fallback instead of Expo UI. Keep false: e2e finds the testIDs
 * inside Expo UI views on iOS (verified, see docs/DECISIONS.md "UI kit").
 */
const USE_RN_FALLBACK = false;

const CHEVRON = Icon.select({ ios: 'chevron.right', android: require('@expo/material-symbols/chevron_right.xml') });
const CHECK = Icon.select({ ios: 'checkmark', android: require('@expo/material-symbols/check.xml') });
const EXTERNAL = Icon.select({ ios: 'arrow.up.right', android: require('@expo/material-symbols/open_in_new.xml') });

export function SettingsForm({ testID, children }: { testID: string; children: ReactNode }) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  if (USE_RN_FALLBACK) {
    return (
      <Screen testID={testID} edges={['bottom']}>
        {children}
      </Screen>
    );
  }
  return (
    <View className="bg-background flex-1" testID={testID}>
      <Host style={{ flex: 1 }} colorScheme={scheme}>
        <FieldGroup>{children}</FieldGroup>
      </Host>
    </View>
  );
}

export function SettingsSection({ title, footer, children, testID }: { title?: string; footer?: string; children: ReactNode; testID?: string }) {
  const colors = useColors();
  if (USE_RN_FALLBACK) {
    return (
      <View className="gap-1">
        <ListSection title={title} testID={testID}>
          {children}
        </ListSection>
        {footer ? (
          <Text variant="muted" className="px-1">
            {footer}
          </Text>
        ) : null}
      </View>
    );
  }
  return (
    <FieldGroup.Section title={title} testID={testID}>
      {children}
      {footer ? (
        <FieldGroup.SectionFooter>
          <NativeText textStyle={{ fontSize: 13, color: colors.mutedForeground }}>{footer}</NativeText>
        </FieldGroup.SectionFooter>
      ) : (
        <Fragment />
      )}
    </FieldGroup.Section>
  );
}

type RowProps = {
  testID: string;
  title: string;
  /** Secondary value shown at the end of the row (current language, status). */
  value?: string;
  subtitle?: string;
  onPress?: () => void;
  external?: boolean;
  destructive?: boolean;
  /** Shows a checkmark: option rows in a single-choice list. */
  selected?: boolean;
};

export function SettingsRow({ testID, title, value, subtitle, onPress, external, destructive, selected }: RowProps) {
  const colors = useColors();
  if (USE_RN_FALLBACK) {
    if (selected !== undefined && onPress) return <ListItem kind="option" testID={testID} title={title} selected={selected} onPress={onPress} />;
    if (!onPress) return <ListItem kind="info" testID={testID} title={title} value={value} subtitle={subtitle} />;
    return <ListItem testID={testID} title={title} value={value} subtitle={subtitle} onPress={onPress} external={external} destructive={destructive} />;
  }
  const trailingIcon = selected ? CHECK : selected === undefined && onPress ? (external ? EXTERNAL : CHEVRON) : null;
  return (
    <NativeListItem
      testID={testID}
      onPress={onPress}
      supportingText={subtitle}
      trailing={
        value || trailingIcon ? (
          <Row spacing={6} alignment="center">
            {value ? <NativeText textStyle={{ color: colors.mutedForeground }}>{value}</NativeText> : <Fragment />}
            {trailingIcon ? <Icon name={trailingIcon} size={13} color={selected ? colors.primary : colors.mutedForeground} /> : <Fragment />}
          </Row>
        ) : undefined
      }
    >
      <NativeText textStyle={{ color: destructive ? colors.destructive : colors.foreground }}>{title}</NativeText>
    </NativeListItem>
  );
}

export function SettingsSwitch({ testID, title, subtitle, value, onValueChange, disabled }: {
  testID: string;
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  if (USE_RN_FALLBACK) {
    return <ListItem kind="switch" testID={testID} title={title} subtitle={subtitle} value={value} onValueChange={onValueChange} disabled={disabled} />;
  }
  return <Switch testID={testID} label={title} value={value} onValueChange={onValueChange} disabled={disabled} />;
}

export function SettingsPicker<T extends string>({ testID, title, value, options, onChange }: {
  testID: string;
  title: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const colors = useColors();
  if (USE_RN_FALLBACK) {
    return (
      <>
        {options.map((o) => (
          <ListItem key={o.value} kind="option" testID={`${testID}-${o.value}`} title={o.label} selected={value === o.value} onPress={() => onChange(o.value)} />
        ))}
      </>
    );
  }
  return (
    <Row alignment="center" spacing={12}>
      <NativeText textStyle={{ color: colors.foreground }}>{title}</NativeText>
      <Spacer flexible />
      <Picker testID={testID} accessibilityLabel={title} selectedValue={value} onValueChange={(v) => onChange(v as T)}>
        {options.map((o) => (
          <Picker.Item key={o.value} label={o.label} value={o.value} />
        ))}
      </Picker>
    </Row>
  );
}
