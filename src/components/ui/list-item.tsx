// Our own grouped-list row (Reusables has no list row). Used on branded screens and as the
// React Native fallback for Expo UI settings rows (see src/components/system/).
import { Check, ChevronRight, ExternalLink } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type Base = { title: string; subtitle?: string; testID: string; destructive?: boolean };

type Props =
  | (Base & { kind?: 'link'; onPress: () => void; value?: string; external?: boolean; accessibilityHint?: string })
  | (Base & { kind: 'switch'; value: boolean; onValueChange: (value: boolean) => void; disabled?: boolean })
  | (Base & { kind: 'info'; value?: string; right?: ReactNode })
  | (Base & { kind: 'option'; selected: boolean; onPress: () => void });

const row = 'min-h-touch flex-row items-center gap-3 px-4 py-3';
const pressed = 'active:bg-accent';

export function ListItem(props: Props) {
  const body = (
    // A long value wraps instead of squeezing the title to a few letters per line.
    <View className="min-w-[40%] flex-1 gap-0.5">
      <Text className={cn(props.destructive && 'text-destructive')}>{props.title}</Text>
      {props.subtitle ? <Text variant="muted">{props.subtitle}</Text> : null}
    </View>
  );

  if (props.kind === 'switch') {
    return (
      <View className={row}>
        {body}
        <Switch
          testID={props.testID}
          checked={props.value}
          onCheckedChange={props.onValueChange}
          disabled={props.disabled}
          accessibilityLabel={props.title}
          accessibilityHint={props.subtitle}
        />
      </View>
    );
  }
  if (props.kind === 'option') {
    return (
      <Pressable
        testID={props.testID}
        onPress={props.onPress}
        accessibilityRole="radio"
        accessibilityState={{ selected: props.selected, checked: props.selected }}
        accessibilityLabel={props.title}
        className={cn(row, pressed)}
      >
        {body}
        {props.selected ? <Icon as={Check} size={18} className="text-primary" /> : null}
      </Pressable>
    );
  }
  if (props.kind === 'info') {
    return (
      <View className={row} testID={props.testID} accessible accessibilityLabel={[props.title, props.value].filter(Boolean).join(', ')}>
        {body}
        {props.value ? <Text className="text-muted-foreground shrink text-end">{props.value}</Text> : null}
        {props.right}
      </View>
    );
  }
  return (
    <Pressable
      testID={props.testID}
      onPress={props.onPress}
      accessibilityRole={props.external ? 'link' : 'button'}
      accessibilityLabel={[props.title, props.value].filter(Boolean).join(', ')}
      accessibilityHint={props.accessibilityHint}
      className={cn(row, pressed)}
    >
      {body}
      {props.value ? <Text className="text-muted-foreground shrink text-end">{props.value}</Text> : null}
      <Icon as={props.external ? ExternalLink : ChevronRight} size={16} className="text-muted-foreground" />
    </Pressable>
  );
}

export function ListSection({ title, children, testID }: { title?: string; children: ReactNode; testID?: string }) {
  return (
    <View className="gap-2" testID={testID}>
      {title ? (
        <Text variant="small" className="text-muted-foreground px-1 leading-5 uppercase" role="heading">
          {title}
        </Text>
      ) : null}
      <View className="bg-card border-border overflow-hidden rounded-lg border">{children}</View>
    </View>
  );
}
