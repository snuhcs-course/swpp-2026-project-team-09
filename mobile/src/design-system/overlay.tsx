/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-23  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClientContext, QueryClientProvider } from '@tanstack/react-query';
import {
  createContext,
  Fragment,
  type ReactElement,
  type ReactNode,
  use,
  useCallback,
  useId,
  useLayoutEffect,
  useState,
} from 'react';
import { EdgeClose } from '@/navigation/edge-back';

type Put = (id: string, layer: ReactNode | null, above?: boolean) => void;

interface Layer {
  node: ReactNode;
  above: boolean;
}

const OverlayContext = createContext<Put | null>(null);

// Where side panels and bottom sheets are drawn: above every screen and the bottom navigation, and under the toast,
// so that a panel covers the whole screen as the frames draw it and a toast it shows stays in view. A Modal would
// hide the toast. Around them all, the left edge's swipe that closes the latest. A layer put `above` is drawn over
// the others, whenever it was put: the Tour's, which points at what the sheets show.
export function OverlayHost({ children }: { children: ReactNode }): ReactElement {
  const [layers, setLayers] = useState<ReadonlyMap<string, Layer>>(new Map());
  const put = useCallback<Put>((id, node, above = false) => {
    setLayers((now) => {
      const next = new Map(now);
      if (node === null) {
        next.delete(id);
      } else {
        next.set(id, { node, above });
      }
      return next;
    });
  }, []);
  const drawn = [...layers];
  return (
    <OverlayContext value={put}>
      <EdgeClose>
        {children}
        {drawn
          .filter(([, layer]) => !layer.above)
          .map(([id, layer]) => (
            <Fragment key={id}>{layer.node}</Fragment>
          ))}
        {drawn
          .filter(([, layer]) => layer.above)
          .map(([id, layer]) => (
            <Fragment key={id}>{layer.node}</Fragment>
          ))}
      </EdgeClose>
    </OverlayContext>
  );
}

// Draws its children in the `OverlayHost` around the app, or where it stands without one, as in the catalogue. They
// read the data of the place that opened them: the query cache there, which is Practice's own while the Tour runs.
export function Overlay({ children, above = false }: { children: ReactNode; above?: boolean }): ReactElement | null {
  const put = use(OverlayContext);
  const queryClient = use(QueryClientContext);
  const id = useId();
  useLayoutEffect(() => {
    const layer =
      queryClient === undefined ? children : <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    put?.(id, layer, above);
  }, [put, id, children, queryClient, above]);
  useLayoutEffect(
    () => (): void => {
      put?.(id, null);
    },
    [put, id],
  );
  return put === null ? <>{children}</> : null;
}
