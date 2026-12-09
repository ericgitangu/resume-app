import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns `false` during server rendering and the first client (hydration)
 * render, then `true` once hydrated. Lets a component paint server-safe
 * defaults first and switch to client-only values (e.g. the resolved theme)
 * on the next commit.
 *
 * Replaces the `useState(false)` + `useEffect(() => setMounted(true), [])`
 * idiom, which `react-hooks/set-state-in-effect` flags, with the equivalent
 * store-based read: the server snapshot is `false`, the client snapshot is
 * `true`, and the empty subscribe never signals a change.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
