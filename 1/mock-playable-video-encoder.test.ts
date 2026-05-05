import { describe, it, expect, vi } from "vitest";
import { PlayableVideoEncoder } from "./playable-video-encoder";

const mockVideoSampleSourceConstructor = vi.fn();
const mockOutputConstructor = vi.fn();
const mockMp4OutputFormatConstructor = vi.fn();
const mockBufferTargetConstructor = vi.fn();
const mockVideoSampleConstructor = vi.fn();

const mockAddVideoTrack = vi.fn();
const mockStart = vi.fn();

const MOCK_QUALITY_HIGH = vi.hoisted(() => 2);

let mockVideoSampleSourceInstance = undefined;
let mockOutputInstance = undefined;
let mockMp4OutputFormatInstance = undefined;
let mockBufferTargetInstance = undefined;

vi.mock("mediabunny", () => ({
  VideoSampleSource: class MockVideoSampleSource {
    constructor(options: unknown) {
      mockVideoSampleSourceConstructor(options);
      mockVideoSampleSourceInstance = this;
    }
  },
  Output: class MockOutput {
    constructor(options: unknown) {
      mockOutputConstructor(options);
    }
    mockOutputInstance = this;

    addVideoTrack = mockAddVideoTrack;
    start = mockStart;
  },
  Mp4OutputFormat: class MockMp4OutputFormat {
    constructor(options: unknown) {
      mockMp4OutputFormatConstructor(options);
      mockMp4OutputFormatInstance = this;
    }
  },
  BufferTarget: class MockBufferTarget {
    constructor(options: unknown) {
      mockBufferTargetConstructor(options);
      mockBufferTargetInstance = this;
    }
  },
  VideoSample: class MockVideoSample {
    constructor(options: unknown) {
      mockVideoSampleConstructor(options);
    }
  },
  QUALITY_HIGH: MOCK_QUALITY_HIGH,
}));

async function getImageBitmap(): ImageBitmap {
  const canvas = document.createElement("canvas");
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "red";
  ctx.fillRect(0, 0, 100, 100);
  return await createImageBitmap(canvas);
}

describe("Mocked PlayableVideoEncoder", () => {
  it("The constructors are called with correct arguments", async () => {
    const bitmap = await getImageBitmap();
    const encoder = new PlayableVideoEncoder(bitmap, 60);
    await encoder.init();

    expect(mockVideoSampleSourceConstructor).toHaveBeenCalledWith({
      codec: "avc",
      bitrate: MOCK_QUALITY_HIGH,
    });
    expect(mockOutputConstructor).toHaveBeenCalledWith({
      format: mockMp4OutputFormatInstance,
      target: mockBufferTargetInstance,
    });
    expect(mockMp4OutputFormatConstructor).toHaveBeenCalledWith({
      fastStart: "in-memory",
    });
    expect(mockBufferTargetConstructor).toHaveBeenCalled();
    expect(mockAddVideoTrack).toHaveBeenCalledWith(
      mockVideoSampleSourceInstance,
    );
    expect(mockStart).toHaveBeenCalled();
  });
});
