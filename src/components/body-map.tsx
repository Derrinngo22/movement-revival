import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Rect } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { BODY_MAP, MAP_HEIGHT, MAP_WIDTH, type Region, type Shape } from '@/data/body-map';
import { useTheme } from '@/hooks/use-theme';
import { bodyPartName } from '@/lib/body-parts';
import type { BodyView } from '@/lib/types';

export const ACCENT = '#208AEF';

type Props = {
  view: BodyView;
  width: number;
  /** Body part slugs that have at least one injury; these are tinted. */
  withInjuries: Set<string>;
  onSelect: (slug: string) => void;
};

export function BodyMap({ view, width, withInjuries, onSelect }: Props) {
  const theme = useTheme();
  const [active, setActive] = useState<string | null>(null);
  const height = (width * MAP_HEIGHT) / MAP_WIDTH;

  const fillFor = (slug: string) => {
    if (slug === active) return ACCENT;
    return withInjuries.has(slug) ? `${ACCENT}55` : theme.backgroundSelected;
  };

  return (
    <View style={styles.wrap}>
      <Svg width={width} height={height} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
        {BODY_MAP[view].map((region: Region) => (
          <G
            key={region.slug}
            {...pressHandlers(region.slug, setActive, onSelect)}>
            {region.shapes.map((shape, i) => (
              <ShapeView
                key={i}
                shape={shape}
                fill={fillFor(region.slug)}
                stroke={theme.background}
              />
            ))}
          </G>
        ))}
      </Svg>
      <ThemedText type="small" themeColor="textSecondary" style={styles.caption}>
        {active ? bodyPartName(active) : 'Tap where it hurts'}
      </ThemedText>
    </View>
  );
}

type PointerLike = { clientX: number; clientY: number };
let pointerStart: PointerLike | null = null;

/**
 * Native uses react-native-svg's press props. On web those become DOM responder props that
 * React doesn't know, and the library overwrites `onClick` with `onPress`, so web uses pointer
 * events instead. A press only counts if the pointer barely moved, so scrolling doesn't select.
 */
function pressHandlers(
  slug: string,
  setActive: (slug: string | null) => void,
  onSelect: (slug: string) => void,
): object {
  if (Platform.OS === 'web') {
    // No accessibilityRole here: on web it turns <g> into a <button>, which can't live inside <svg>.
    return {
      'aria-label': bodyPartName(slug),
      onPointerDown: (e: PointerLike) => {
        pointerStart = { clientX: e.clientX, clientY: e.clientY };
        setActive(slug);
      },
      onPointerUp: (e: PointerLike) => {
        const moved =
          !pointerStart ||
          Math.hypot(e.clientX - pointerStart.clientX, e.clientY - pointerStart.clientY) > 10;
        pointerStart = null;
        if (!moved) onSelect(slug);
      },
      onPointerEnter: () => setActive(slug),
      onPointerLeave: () => setActive(null),
      style: { cursor: 'pointer' },
    };
  }
  return {
    accessibilityLabel: bodyPartName(slug),
    accessibilityRole: 'button',
    onPress: () => onSelect(slug),
    onPressIn: () => setActive(slug),
    onPressOut: () => setActive(null),
  };
}

function ShapeView({ shape, fill, stroke }: { shape: Shape; fill: string; stroke: string }) {
  const common = { fill, stroke, strokeWidth: 2 };
  return shape.kind === 'ellipse' ? (
    <Ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} {...common} />
  ) : (
    <Rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.r} {...common} />
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.two },
  caption: { minHeight: 20 },
});
