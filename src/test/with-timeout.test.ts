import { describe, it, expect, vi } from "vitest";
import { withFallback } from "@/lib/with-timeout";

describe("AI message timeout", () => {
  it("uses the AI result when it arrives within 5 s", async () => {
    await expect(withFallback(Promise.resolve("ai"), "fallback")).resolves.toBe("ai");
  });
  it("falls back when the call fails", async () => {
    await expect(withFallback(Promise.reject(new Error("x")), "fallback")).resolves.toBe("fallback");
  });
  it("falls back after 5 s when the call is slow", async () => {
    vi.useFakeTimers();
    const p = withFallback(new Promise<string>(() => {}), "fallback");
    vi.advanceTimersByTime(5000);
    await expect(p).resolves.toBe("fallback");
    vi.useRealTimers();
  });
});
