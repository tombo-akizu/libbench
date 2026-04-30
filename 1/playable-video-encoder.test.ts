// @vitest-environment jsdom

import { describe, it, expect, vi, afterEach } from "vitest";
import { getMediaSourceClass } from "./playable-video-encoder";

describe("MediaSource detection", () => {
  afterEach(() => {
    Reflect.deleteProperty(window, "ManagedMediaSource");
    Reflect.deleteProperty(window, "MediaSource");
    Reflect.deleteProperty(window, "WebKitMediaSource");
    vi.restoreAllMocks();
  });

  it("With ManagedMediaSource", () => {
    Object.defineProperty(window, "ManagedMediaSource", {
      value: null,
      configurable: true,
    });

    expect(getMediaSourceClass()).toBe(ManagedMediaSource);
  });

  it("With MediaSource", () => {
    Object.defineProperty(window, "MediaSource", {
      value: null,
      configurable: true,
    });

    expect(getMediaSourceClass()).toBe(MediaSource);
  });

  it("With WebKitMediaSource", () => {
    Object.defineProperty(window, "WebKitMediaSource", {
      value: null,
      configurable: true,
    });

    expect(getMediaSourceClass()).toBe(WebKitMediaSource);
  });

  it("Neither ManagedMediaSource nor MediaSource are supported on this device", () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(getMediaSourceClass()).toBe(null);
    expect(spy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(
      "Neither ManagedMediaSource nor MediaSource are supported on this device",
    );
  });
});
