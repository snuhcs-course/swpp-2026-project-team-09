/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet } from 'react-native';
import { BottomSheet, color, Icon, ListRow, RowCard, SheetTitle, space } from '@/design-system';
import { TAB_NAMES, TOUR_TABS } from '@/features/tour/tab-tours';
import { useTabTours } from '@/features/tour/use-tab-tours';
import { useTour } from '@/features/tour/use-tour';

// The sheet "앱 둘러보기" opens: the Tour from its first chapter, or one tab's own tour. The Tour's row says that it
// runs on "예시 화면", as the start sheet a replay does not show says after Onboarding.
function TourChoices({ open, close }: { open: boolean; close: () => void }): ReactElement {
  const { replay } = useTour();
  const tabTours = useTabTours();
  return (
    <BottomSheet
      head={<SheetTitle>앱 둘러보기</SheetTitle>}
      label="앱 둘러보기"
      onClose={close}
      open={open}
      testID="tour-choices"
    >
      <RowCard style={styles.choices}>
        <ListRow
          leading={null}
          lines={['지도, AI에게 묻기, 퀘스트, 파티 · 예시 화면']}
          onPress={() => {
            close();
            replay();
          }}
          title="처음부터 둘러보기"
        />
        {TOUR_TABS.map((tab) => (
          <ListRow
            key={tab}
            leading={null}
            onPress={() => {
              close();
              tabTours?.replay(tab);
            }}
            title={`${TAB_NAMES[tab]} 탭`}
          />
        ))}
      </RowCard>
    </BottomSheet>
  );
}

// "앱 둘러보기": the Tour (P09) again, or one tab's own tour, whether or not it was seen (HE H7).
export function TourRow(): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <RowCard>
        <ListRow
          leading={<Icon color={color.inkMuted} name="info" size={20} />}
          onPress={() => {
            setOpen(true);
          }}
          title="앱 둘러보기"
          trailing={<Icon color={color.inkMuted} name="chevronRight" size={16} />}
        />
      </RowCard>
      <TourChoices
        close={() => {
          setOpen(false);
        }}
        open={open}
      />
    </>
  );
}

const styles = StyleSheet.create({
  choices: { marginHorizontal: space[5] },
});
