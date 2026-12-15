// Dev-only gallery of both UI layers in the current language and theme. Labels reuse app strings
// so translations and the pseudo-locale show up here; section names are English (debug only).
import { Button as NativeButton, Checkbox as NativeCheckbox, FieldGroup, Host, Slider } from '@expo/ui';
import { Check, Settings } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useColorScheme, View } from 'react-native';

import { SettingsPicker, SettingsRow, SettingsSection, SettingsSwitch } from '@/components/system/settings-form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Screen } from '@/components/ui/screen';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { usePreferences, type ThemePreference } from '@/lib/storage/preferences';

function Group({ name, children }: { name: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="small" className="text-muted-foreground uppercase">
        {name}
      </Text>
      {children}
    </View>
  );
}

export function UiGallery() {
  const { t } = useTranslation();
  const theme = usePreferences((s) => s.theme);
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [on, setOn] = useState(true);
  const [goal, setGoal] = useState('organize');
  const [tab, setTab] = useState('month');
  const [slider, setSlider] = useState(0.4);
  const goals = ['organize', 'saveTime', 'explore'] as const;

  return (
    <Screen testID="debug-ui-screen" edges={['bottom']}>
      <Group name="Theme (ToggleGroup)">
        <ToggleGroup
          testID="gallery-theme"
          type="single"
          variant="outline"
          value={theme}
          onValueChange={(v) => v && usePreferences.getState().set({ theme: v as ThemePreference })}
        >
          <ToggleGroupItem value="system" isFirst aria-label={t('settings.preferences.system')}>
            <Text>{t('settings.preferences.system')}</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="light" aria-label={t('settings.preferences.themeLight')}>
            <Text>{t('settings.preferences.themeLight')}</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="dark" isLast aria-label={t('settings.preferences.themeDark')}>
            <Text>{t('settings.preferences.themeDark')}</Text>
          </ToggleGroupItem>
        </ToggleGroup>
      </Group>

      <Group name="Text">
        <Text variant="h1">{t('home.title')}</Text>
        <Text variant="lead">{t('home.subtitle')}</Text>
        <Text>{t('onboarding.welcome.body')}</Text>
        <Text variant="muted">{t('settings.privacy.analyticsHint')}</Text>
      </Group>

      <Group name="Button">
        <Button testID="gallery-button">
          <Text>{t('paywall.ctaTrial')}</Text>
        </Button>
        <Button variant="secondary">
          <Text>{t('common.continue')}</Text>
        </Button>
        <Button variant="outline">
          <Text>{t('paywall.restore')}</Text>
        </Button>
        <Button variant="destructive">
          <Text>{t('account.deleteConfirm')}</Text>
        </Button>
        <View className="flex-row flex-wrap gap-2">
          <Button variant="ghost">
            <Text>{t('common.notNow')}</Text>
          </Button>
          <Button variant="link">
            <Text>{t('paywall.terms')}</Text>
          </Button>
          <Button variant="ghost" size="icon" accessibilityLabel={t('home.openSettings')}>
            <Icon as={Settings} className="text-foreground size-6" />
          </Button>
        </View>
      </Group>

      <Group name="Badge, Avatar, Separator">
        <View className="flex-row flex-wrap items-center gap-2">
          <Badge>
            <Text>{t('home.badgePro')}</Text>
          </Badge>
          <Badge variant="secondary">
            <Text>{t('home.badgeFree')}</Text>
          </Badge>
          <Badge variant="outline">
            <Text>{t('paywall.bestValue')}</Text>
          </Badge>
          <Badge variant="destructive">
            <Text>{t('paywall.testMode')}</Text>
          </Badge>
          <Avatar alt="PS">
            <AvatarFallback>
              <Text>PS</Text>
            </AvatarFallback>
          </Avatar>
        </View>
        <Separator />
      </Group>

      <Group name="Card">
        <Card>
          <CardHeader>
            <CardTitle>{t('onboarding.private.title')}</CardTitle>
            <CardDescription>{t('onboarding.private.body')}</CardDescription>
          </CardHeader>
          <CardContent className="gap-2">
            {[t('paywall.feature1'), t('paywall.feature2'), t('paywall.feature3')].map((f) => (
              <View key={f} className="flex-row items-start gap-2">
                <Icon as={Check} className="text-primary mt-0.5 size-5" />
                <Text className="flex-1">{f}</Text>
              </View>
            ))}
          </CardContent>
        </Card>
      </Group>

      <Group name="Input, Textarea, Label">
        <Label nativeID="gallery-email-label">{t('account.emailLabel')}</Label>
        <Input testID="gallery-input" aria-labelledby="gallery-email-label" placeholder={t('account.emailPlaceholder')} keyboardType="email-address" autoCapitalize="none" />
        <Textarea testID="gallery-textarea" placeholder={t('consent.body')} />
      </Group>

      <Group name="Switch, Checkbox, RadioGroup">
        <View className="flex-row items-center gap-3">
          <Switch testID="gallery-switch" checked={on} onCheckedChange={setOn} nativeID="gallery-switch-label" />
          <Label nativeID="gallery-switch-label" onPress={() => setOn(!on)} className="flex-1">
            {t('settings.privacy.analytics')}
          </Label>
        </View>
        <View className="flex-row items-center gap-3">
          <Checkbox testID="gallery-checkbox" checked={on} onCheckedChange={setOn} aria-labelledby="gallery-check-label" />
          <Label nativeID="gallery-check-label" onPress={() => setOn(!on)} className="flex-1">
            {t('settings.privacy.crashReports')}
          </Label>
        </View>
        <RadioGroup value={goal} onValueChange={setGoal} className="gap-3">
          {goals.map((g) => (
            <View key={g} className="flex-row items-center gap-3">
              <RadioGroupItem value={g} aria-labelledby={`gallery-radio-${g}`} testID={`gallery-radio-${g}`} />
              <Label nativeID={`gallery-radio-${g}`} onPress={() => setGoal(g)} className="flex-1">
                {t(`onboarding.goal.${g}`)}
              </Label>
            </View>
          ))}
        </RadioGroup>
      </Group>

      <Group name="Select">
        <Select defaultValue={{ value: 'organize', label: t('onboarding.goal.organize') }}>
          <SelectTrigger testID="gallery-select">
            <SelectValue placeholder={t('onboarding.goal.title')} />
          </SelectTrigger>
          <SelectContent>
            {goals.map((g) => (
              <SelectItem key={g} value={g} label={t(`onboarding.goal.${g}`)} />
            ))}
          </SelectContent>
        </Select>
      </Group>

      <Group name="Tabs, Progress, Skeleton">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            {(['week', 'month', 'year'] as const).map((p) => (
              <TabsTrigger key={p} value={p}>
                <Text>{t(`paywall.periodUnit.${p}`)}</Text>
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={tab}>
            <Text variant="muted">{t('paywall.billed', { price: '4,99 €', period: t(`paywall.periodUnit.${tab as 'week'}`) })}</Text>
          </TabsContent>
        </Tabs>
        <Progress value={slider * 100} accessibilityLabel={t('onboarding.progress', { current: 2, total: 5 })} />
        <Skeleton className="h-12 w-full" />
      </Group>

      <Group name="Dialog, AlertDialog, Tooltip">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" testID="gallery-dialog">
              <Text>{t('legal.businessInfo')}</Text>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('legal.businessInfo')}</DialogTitle>
              <DialogDescription>{t('onboarding.private.body')}</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" testID="gallery-alert-dialog">
              <Text>{t('backup.importConfirm')}</Text>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('backup.importConfirmTitle')}</AlertDialogTitle>
              <AlertDialogDescription>{t('backup.importConfirmBody', { date: '1.1.2026' })}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                <Text>{t('common.cancel')}</Text>
              </AlertDialogCancel>
              <AlertDialogAction>
                <Text>{t('backup.importConfirm')}</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" testID="gallery-tooltip">
              <Text>{t('paywall.restore')}</Text>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <Text>{t('paywall.restoreNone')}</Text>
          </TooltipContent>
        </Tooltip>
      </Group>

      <Group name="Expo UI (native)">
        <View className="h-[620px] overflow-hidden rounded-lg">
          <Host style={{ flex: 1 }} colorScheme={scheme}>
            <FieldGroup>
              <SettingsSection title={t('settings.preferences.section')} footer={t('settings.privacy.analyticsHint')}>
                <SettingsRow testID="gallery-native-row" title={t('settings.preferences.language')} value="English" onPress={() => {}} />
                <SettingsRow testID="gallery-native-external" title={t('paywall.privacy')} external onPress={() => {}} />
                <SettingsRow testID="gallery-native-selected" title={t('settings.preferences.system')} selected onPress={() => {}} />
                <SettingsRow testID="gallery-native-info" title={t('settings.support.version', { version: '1.0.0', build: '1' })} />
                <SettingsRow testID="gallery-native-destructive" title={t('account.deleteConfirm')} destructive onPress={() => {}} />
              </SettingsSection>
              <SettingsSection title={t('settings.privacy.section')}>
                <SettingsSwitch testID="gallery-native-switch" title={t('settings.privacy.analytics')} value={on} onValueChange={setOn} />
                <SettingsPicker
                  testID="gallery-native-picker"
                  title={t('settings.preferences.theme')}
                  value={theme}
                  options={[
                    { value: 'system', label: t('settings.preferences.system') },
                    { value: 'light', label: t('settings.preferences.themeLight') },
                    { value: 'dark', label: t('settings.preferences.themeDark') },
                  ]}
                  onChange={(v) => usePreferences.getState().set({ theme: v })}
                />
                <NativeCheckbox testID="gallery-native-checkbox" label={t('settings.privacy.crashReports')} value={on} onValueChange={setOn} />
                <Slider testID="gallery-native-slider" value={slider} onValueChange={setSlider} />
                <NativeButton testID="gallery-native-button" label={t('paywall.ctaTrial')} variant="filled" onPress={() => {}} />
              </SettingsSection>
            </FieldGroup>
          </Host>
        </View>
      </Group>
    </Screen>
  );
}
