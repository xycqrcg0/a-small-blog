import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { ApiError } from "./api";
import { useAsync } from "./useAsync";

describe("useAsync", () => {
    it("resolves data and updates state", async () => {
        const fetcher = vi.fn().mockResolvedValue(42);
        const { result } = renderHook(() => useAsync(fetcher, []));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.data).toBe(42);
        expect(result.current.error).toBeNull();
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it("wraps errors into ApiError", async () => {
        const fetcher = vi.fn().mockRejectedValue(new Error("boom"));
        const { result } = renderHook(() => useAsync(fetcher, []));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.error).toBeInstanceOf(ApiError);
        expect(result.current.error?.message).toBe("boom");
    });

    it("reload triggers fetch again", async () => {
        const fetcher = vi.fn().mockResolvedValue("ok");
        const { result } = renderHook(() => useAsync(fetcher, []));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        result.current.reload();

        await waitFor(() => {
            expect(fetcher).toHaveBeenCalledTimes(2);
        });
    });
});
