import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** True while Reduce Motion is on in the iPhone's settings. */
export const useReduceMotion = () =>
  useSetting('reduceMotionChanged', AccessibilityInfo.isReduceMotionEnabled);

/** True while Reduce Transparency is on in the iPhone's settings. */
export const useReduceTransparency = () =>
  useSetting('reduceTransparencyChanged', AccessibilityInfo.isReduceTransparencyEnabled);

function useSetting(event: 'reduceMotionChanged' | 'reduceTransparencyChanged', read: () => Promise<boolean>): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let active = true;
    read().then(
      (now) => active && setOn(now),
      () => {},
    );
    const listener = AccessibilityInfo.addEventListener(event, setOn);
    return () => {
      active = false;
      listener.remove();
    };
  }, [event, read]);
  return on;
}
