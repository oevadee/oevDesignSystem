import { useContext, useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext, SafeAreaProvider, SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { spacing, useTheme } from '../theme';

export type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  /** 16 pt around the content. Turn off for lists that run edge to edge. */
  padded?: boolean;
  /**
   * Where the content stays clear of the header, the tab bar and the edges of the iPhone: everywhere, unless you
   * leave some out. Ignored with `scroll`, where iOS insets the content.
   */
  edges?: readonly Edge[];
  /** Applied to the content, inside the scroll view when `scroll` is set. */
  style?: StyleProp<ViewStyle>;
};

const everywhere: readonly Edge[] = ['top', 'left', 'right', 'bottom'];

/** Until iOS has measured, for a screen with no provider around it, such as in a test. */
const unmeasured = {
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
  frame: { x: 0, y: 0, width: 0, height: 0 },
};

export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = everywhere,
  style,
}: ScreenProps) {
  const { colors } = useTheme();
  const background = { backgroundColor: colors.background };
  const isMeasured = useContext(SafeAreaInsetsContext) !== null;
  const [height, setHeight] = useState(0);
  const [insets, setInsets] = useState<number | null>(null);

  if (!scroll) {
    return (
      // Its own provider, as only one inside the screen knows the glass header and tab bar that lie over it.
      <SafeAreaProvider initialMetrics={isMeasured ? undefined : unmeasured} style={[styles.fill, background]}>
        <SafeAreaView edges={edges} style={styles.fill}>
          <View style={[styles.fill, padded && styles.padded, style]}>{children}</View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }
  // iOS adds the header, tab bar and home indicator to the content as insets. Content that only
  // grew to the scroll view's height would then scroll by those insets, so it fills what is left.
  const fill = height > 0 && insets !== null ? { minHeight: height - insets } : styles.grow;
  return (
    <View style={[styles.fill, background]}>
      {/* Measures the insets here, where they include the tab bar, without changing them for the content. */}
      <SafeAreaProvider style={StyleSheet.absoluteFill} pointerEvents="none">
        <InsetsProbe onChange={setInsets} />
      </SafeAreaProvider>
      <ScrollView
        style={styles.fill}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        contentContainerStyle={[fill, padded && styles.padded, style]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

/** Reports the top and bottom insets of the provider around it. */
function InsetsProbe({ onChange }: { onChange: (vertical: number) => void }) {
  const { top, bottom } = useSafeAreaInsets();
  useEffect(() => onChange(top + bottom), [top, bottom, onChange]);
  return null;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  padded: { padding: spacing.md },
});
