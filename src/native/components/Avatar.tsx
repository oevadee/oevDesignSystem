import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { avatarLook } from '../../tokens';

import { Text } from './Text';

export type AvatarProps = {
  /** Its first letter shows when there is no picture, or it does not load. */
  name: string;
  url?: string | null;
  /** Names the picture on this iPhone, for a link that changes, so that it is loaded only once. */
  cacheKey?: string;
  /** Picks the colour behind the letter. An id that never changes; the name when left out. */
  seed?: string;
  size?: number;
};

/** A person's picture, or their first letter on a colour of their own, or a person when there is no name. Decoration: write the name beside it. */
export function Avatar({ name, url, cacheKey, seed = name, size = 36 }: AvatarProps) {
  // The one that failed, so that a new link is tried again.
  const [broken, setBroken] = useState<string | null>(null);
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (url && url !== broken) {
    return (
      <Image
        source={{ uri: url, cacheKey }}
        style={shape}
        contentFit="cover"
        transition={150}
        accessible={false}
        testID="picture"
        onError={() => setBroken(url)}
      />
    );
  }
  const { letter, background, ink } = avatarLook(name, seed);
  return (
    <View accessibilityElementsHidden style={[shape, styles.letter, { backgroundColor: background }]}>
      {letter ? (
        <Text allowFontScaling={false} style={[styles.bold, { color: ink, fontSize: size * 0.42, lineHeight: size * 0.55 }]}>
          {letter}
        </Text>
      ) : (
        <Image source="sf:person.fill" tintColor={ink} style={{ width: size * 0.5, height: size * 0.5 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  letter: { alignItems: 'center', justifyContent: 'center' },
  bold: { fontWeight: '700' },
});
