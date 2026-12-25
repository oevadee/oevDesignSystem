import { Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ProfileButton, type ProfileButtonProps } from '../components/ProfileButton';

import { useHeaderOptions } from './header';

export type TabStackProps = {
  title: string;
  profile: ProfileButtonProps;
  /** One more button of this tab, left of the profile: a `HeaderButton`. */
  action?: ReactNode;
  /** A `Stack.Screen` for each further screen that opens inside this tab. */
  children?: ReactNode;
};

/**
 * The `_layout` of every tab: a glass header with the title, and the profile at the top right. Native tabs have no
 * header of their own, so each tab is a small stack around its `index`.
 */
export function TabStack({ title, profile, action, children }: TabStackProps) {
  return (
    <Stack screenOptions={useHeaderOptions()}>
      <Stack.Screen
        name="index"
        options={{
          title,
          headerRight: () => (
            <View style={styles.buttons}>
              {action}
              <ProfileButton {...profile} />
            </View>
          ),
        }}
      />
      {children}
    </Stack>
  );
}

const styles = StyleSheet.create({ buttons: { flexDirection: 'row', alignItems: 'center' } });
