import { useEffect, useRef, useState } from "react";
import { ApiError } from "./api";

export type AsyncState<T> = {
  data: T | undefined;
  loading: boolean;
  error: ApiError | null;
  reload: () => void;
};

export function useAsync<T>(
  fetcher: () => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
): AsyncState<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [tick, setTick] = useState(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    let cancelled = false;
    fetcher()
      .then((d) => {
        if (cancelled || !mounted.current) return;
        setData(d);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled || !mounted.current) return;
        const err = e instanceof ApiError ? e : new ApiError(0, 0, (e as Error).message);
        setError(err);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { data, loading, error, reload: () => setTick((t) => t + 1) };
}
