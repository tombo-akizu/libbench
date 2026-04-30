// @vitest-environment jsdom

import { describe, it, expect, vi } from "vitest";
import { Output } from "mediabunny";
import { PlayableVideoEncoder } from "./playable-video-encoder";

describe("PlayableVideoEncoder", () => {
  it("Construct PlayableVideoEncoder with odd size", async () => {
    const imageBitmapMock = {
      width: 101,
      height: 91,
      close: vi.fn(),
    } as unknown as ImageBitmap;

    const encoder = new PlayableVideoEncoder(imageBitmapMock, 30);

    const addVideoTrackMock = vi.spyOn(Output.prototype, "addVideoTrack");
    const startMock = vi.spyOn(Output.prototype, "start");

    await encoder.init();

    expect(encoder instanceof PlayableVideoEncoder).toBe(true);
    expect(encoder.width).toBe(102);
    expect(encoder.height).toBe(92);
    expect(encoder.output.state).toBe("started");
    expect(addVideoTrackMock).toHaveBeenCalled();
    expect(startMock).toHaveBeenCalled();
  });

  it("Construct PlayableVideoEncoder with even size", async () => {
    const imageBitmapMock = {
      width: 100,
      height: 90,
      close: vi.fn(),
    } as unknown as ImageBitmap;

    const encoder = new PlayableVideoEncoder(imageBitmapMock, 30);

    const addVideoTrackMock = vi.spyOn(Output.prototype, "addVideoTrack");
    const startMock = vi.spyOn(Output.prototype, "start");

    await encoder.init();

    expect(encoder instanceof PlayableVideoEncoder).toBe(true);
    expect(encoder.width).toBe(100);
    expect(encoder.height).toBe(90);
    expect(encoder.output.state).toBe("started");
    expect(addVideoTrackMock).toHaveBeenCalled();
    expect(startMock).toHaveBeenCalled();
  });
});
