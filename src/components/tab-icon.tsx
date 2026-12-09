import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type TabIconName = 'home' | 'history' | 'stats' | 'budget';

const HOME_PATH =
  'M12 2.4 L21.2 10.2 L21.2 20.1 A1.5 1.5 0 0 1 19.7 21.6 L15.3 21.6 L15.3 14.4 L8.7 14.4 L8.7 21.6 L4.3 21.6 A1.5 1.5 0 0 1 2.8 20.1 L2.8 10.2 Z';
const CLOCK_HANDS = 'M12 6.9 L12 12.2 L16 14.4';

/** Hand-drawn vector tab icons rendered with react-native-svg. */
export function TabIcon({
  name,
  color,
  size = 24,
}: {
  name: TabIconName;
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === 'home' ? <Path d={HOME_PATH} fill={color} /> : null}

      {name === 'history' ? (
        <>
          <Circle cx={12} cy={12} r={9.4} stroke={color} strokeWidth={1.8} />
          <Path
            d={CLOCK_HANDS}
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}

      {name === 'budget' ? (
        <>
          <Rect
            x={2.4}
            y={5.4}
            width={19.2}
            height={13.2}
            rx={4.2}
            stroke={color}
            strokeWidth={1.8}
          />
          <Rect x={13.4} y={9.9} width={8.2} height={4.8} rx={2.4} fill={color} />
        </>
      ) : null}

      {name === 'stats' ? (
        <>
          <Rect x={3.2} y={12.4} width={4.4} height={8.4} rx={2.2} fill={color} />
          <Rect x={9.8} y={4.6} width={4.4} height={16.2} rx={2.2} fill={color} />
          <Rect x={16.4} y={8.8} width={4.4} height={12} rx={2.2} fill={color} />
        </>
      ) : null}
    </Svg>
  );
}
