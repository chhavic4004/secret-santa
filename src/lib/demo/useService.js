import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getVersion, subscribe } from "@/lib/demo/store";

/**
 * Runs a service call and re-runs it whenever the demo store changes, so every
 * screen reflects writes made anywhere else in the app.
 */
export function useService(fn, deps = []) {
  const version = useSyncExternalStore(subscribe, getVersion, () => 0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    let alive = true;
    setState((current) => (current.data === null ? { ...current, loading: true } : current));
    Promise.resolve()
      .then(() => fnRef.current())
      .then((data) => {
        if (alive) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (alive) setState({ data: null, loading: false, error });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);

  return state;
}