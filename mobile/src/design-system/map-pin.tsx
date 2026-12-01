/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { type ImageSourcePropType, StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { Avatar, type PresenceStatus } from './avatar';
import { Glass } from './glass';
import type { IconName } from './icon';
import { type MapPlaceKind, placeKindLook } from './map-kinds';
import { MapGuide, MapRestaurant, MapStudyPin } from './map-service-pin';
import { MapMark, markHalo } from './map-mark';
import { MarkBadges } from './map-mark-badges';
import { MapTag } from './map-tag';
import { color, halo, mapMark, radius, shadow, text } from './tokens';

export { type MapPlaceKind, placeKindLook } from './map-kinds';
export type MapPinKind = MapPlaceKind | 'me' | 'friend';

interface MePinProps {
  kind: 'me';
  // At three quarters of its size, as the `Main` frame draws it while the whole campus is in view.
  small?: boolean;
}

interface FriendPinProps {
  kind: 'friend';
  // The Friend's name, photo and status, as on an Avatar.
  name: string;
  source?: ImageSourcePropType;
  status?: PresenceStatus;
  label?: string;
}

interface CategoryPinProps {
  kind: MapPlaceKind;
  // Short, 8 characters at most: a tag's name beside its icon, from the map's "names" level.
  label?: string;
  // People who joined, or events clustered here.
  count?: number;
  selected?: boolean;
  // Another icon than the kind's own, filled where `filled` is set: a Favorite Event's star.
  icon?: IconName;
  filled?: boolean;
  // Translucent grey: a place the User may not use, such as a study building none of whose spaces is open to them.
  muted?: boolean;
  // The red dot: something new, or an invitation waiting for the User's answer.
  dot?: boolean;
}

type MapPinProps = MePinProps | FriendPinProps | CategoryPinProps;

// The name under a Friend's pin, on glass.
function Label({ children }: { children: string }): ReactElement {
  return (
    <Glass level="mapChip" style={styles.label}>
      <Text style={styles.labelText}>{children}</Text>
    </Glass>
  );
}

// The shuttle's vehicle (P06-129): the map mark's rounded square in its colour with a white bus, no stick.
function ShuttlePin({ count = 0, selected = false, label, dot = false }: Omit<CategoryPinProps, 'kind'>): ReactElement {
  const { fill, icon, name } = placeKindLook('shuttle');
  return (
    <MapMark
      glyph={icon}
      ink={fill}
      label={count > 0 ? `${label ?? name} ${count}` : (label ?? name)}
      shape="square"
      signals={{ count, dot }}
      size="normal"
      state={selected ? 'chosen' : 'resting'}
    />
  );
}

function CategoryPin({ muted, ...props }: CategoryPinProps): ReactElement {
  const { kind, selected, label } = props;
  if (kind === 'dining') {
    return <MapRestaurant count={props.count} dot={props.dot} selected={selected} />;
  }
  if (kind === 'library') {
    return (
      <MapStudyPin
        count={props.count}
        dot={props.dot}
        muted={muted}
        name={label ?? placeKindLook(kind).name}
        selected={selected}
      />
    );
  }
  if (kind === 'shuttle') {
    return <ShuttlePin {...props} />;
  }
  if (kind === 'guide') {
    return <MapGuide count={props.count} dot={props.dot} selected={selected} />;
  }
  return <MapTag {...props} />;
}

// A marker over the map. `me` is the only use of the `me` colour. A Friend is an Avatar with the friend ring. Every
// place is the map mark (P06-129): a 행사, a 파티 and a 퀘스트 (`MapTag`), a 식당 and a 공부공간 rounds, the shuttle a
// rounded square, none with a tail.
export function MapPin(props: MapPinProps): ReactElement {
  if (props.kind === 'me') {
    return (
      <View
        accessibilityLabel="내 위치"
        accessibilityRole="image"
        accessible
        style={[styles.me, props.small === true && styles.smallMe]}
      >
        <View style={[styles.meDot, props.small === true && styles.smallMeDot]} />
      </View>
    );
  }
  if (props.kind === 'friend') {
    return (
      <View style={styles.pin}>
        <Avatar name={props.name} ring="friend" source={props.source} status={props.status} />
        {props.label === undefined ? null : <Label>{props.label}</Label>}
      </View>
    );
  }
  return <CategoryPin {...props} />;
}

// A place from far away, when the whole campus is in view (P06-129): a 행사, a 파티 and a 퀘스트 the small mark of 24, a
// campus service, such as a shuttle stop, the rounded square it was in its colour inside a white rim (the owner,
// 2026-12-01), chosen with the halo.
export function MapDot({
  kind,
  selected = false,
  dot = false,
}: {
  kind: MapPlaceKind;
  selected?: boolean;
  dot?: boolean;
}): ReactElement {
  const { fill, service, name } = placeKindLook(kind);
  if (!service) {
    return <MapTag dot={dot} far kind={kind} selected={selected} />;
  }
  return (
    <View
      accessibilityLabel={name}
      accessibilityRole="image"
      accessibilityState={{ selected }}
      accessible
      style={styles.pin}
    >
      <View
        style={[
          styles.stop,
          {
            backgroundColor: fill,
            boxShadow: selected ? `${markHalo(fill)}, ${mapMark.chosenShadow}` : mapMark.shadow,
          },
        ]}
      >
        {dot ? <MarkBadges dot /> : null}
      </View>
    </View>
  );
}

const ME_HALO = 48;
const ME_DOT = 16;
const ME_BORDER = 3;
const ME_SMALL = 0.75;

const styles = StyleSheet.create({
  pin: {
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  stop: {
    width: mapMark.stop.side,
    height: mapMark.stop.side,
    borderRadius: mapMark.stop.round,
    borderWidth: mapMark.ring,
    borderColor: color.surface,
  },
  label: {
    marginTop: 2,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: radius.full,
  },
  labelText: { ...text.micro, color: color.ink },
  me: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ME_HALO,
    height: ME_HALO,
    borderRadius: radius.full,
    backgroundColor: halo.me,
  },
  meDot: {
    width: ME_DOT,
    height: ME_DOT,
    borderRadius: radius.full,
    borderWidth: ME_BORDER,
    borderColor: color.surface,
    backgroundColor: color.me,
    boxShadow: shadow.float,
  },
  smallMe: { width: ME_HALO * ME_SMALL, height: ME_HALO * ME_SMALL },
  smallMeDot: { width: ME_DOT * ME_SMALL, height: ME_DOT * ME_SMALL, borderWidth: ME_BORDER * ME_SMALL },
});
