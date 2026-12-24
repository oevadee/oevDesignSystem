import { NativeTabs } from 'expo-router/native-tabs';
import type { ComponentProps } from 'react';

import { useTheme } from '../theme';

type SymbolName = Extract<Extract<ComponentProps<typeof NativeTabs.Trigger.Icon>, { sf?: unknown }>['sf'], string>;

export type AppTab = {
  /** The route, such as 'index' or 'wardrobe'. */
  name: string;
  /** One word. */
  label: string;
  /** An SF Symbol, such as 'sun.max'. */
  icon: SymbolName;
  /** The filled symbol while selected, such as 'sun.max.fill'. Leave out when there is none. */
  selectedIcon?: SymbolName;
  /** A dot when something is new. */
  hasNews?: boolean;
};

export type AppTabsProps = { tabs: readonly AppTab[] };

/** The tab bar of every app: glass, the accent on the selected tab, and smaller while scrolling down. */
export function AppTabs({ tabs }: AppTabsProps) {
  const { colors } = useTheme();
  return (
    <NativeTabs tintColor={colors.accentText} minimizeBehavior="onScrollDown">
      {tabs.map(({ name, label, icon, selectedIcon = icon, hasNews = false }) => (
        <NativeTabs.Trigger key={name} name={name}>
          <NativeTabs.Trigger.Label>{label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: icon, selected: selectedIcon }} />
          {/* Left out, not hidden: `hidden` does not work on every badge. */}
          {hasNews ? <NativeTabs.Trigger.Badge /> : null}
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
