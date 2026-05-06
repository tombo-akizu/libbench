import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  AudioSample,
  AudioSampleSource,
  VideoSample,
  VideoSampleSource,
} from "mediabunny";
import { addVideoSampleAndCloseFrame, addAudioSample } from "./add-sample.ts";

vi.mock("mediabunny", async () => {
  const actual =
    await vi.importActual<typeof import("mediabunny")>("mediabunny");

  return {
    ...actual,
    AudioSample: vi.fn(
      class MockAudioSample {
        constructor(options: unknown) {}
        close = vi.fn();
      },
    ),
    AudioSampleSource: vi.fn(
      class MockAudioSampleSource {
        constructor(options: unknown) {}
        add = vi.fn();
        close = vi.fn();
      },
    ),
    VideoSampleSource: vi.fn(
      class MockVideoSampleSource {
        constructor(options: unknown) {}
        add = vi.fn();
        close = vi.fn();
      },
    ),
    VideoSample: vi.fn(
      class MockVideoSample {
        constructor(options: unknown) {}
        close = vi.fn();
      },
    ),
  };
});

describe("addVideoSampleAndCloseFrame", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Creates VideoSample from frameToEncode", async () => {
    const mockVideoFrame = { close: vi.fn() } as unknown as VideoFrame;
    const mockVideoSampleSource = new VideoSampleSource({});

    await addVideoSampleAndCloseFrame(mockVideoFrame, mockVideoSampleSource);

    expect(VideoSample.prototype.constructor).toHaveBeenCalledWith(
      mockVideoFrame,
    );
  });

  it("Adds VideoSample to videoSampleSource", async () => {
    vi.mocked(VideoSample).mockImplementation(
      class {
        mocked = "videoSample";
        close = vi.fn();
      },
    );

    const mockVideoFrame = { close: vi.fn() } as unknown as VideoFrame;
    const mockVideoSampleSource = new VideoSampleSource({});

    await addVideoSampleAndCloseFrame(mockVideoFrame, mockVideoSampleSource);

    expect(mockVideoSampleSource.add).toHaveBeenCalledWith(
      expect.objectContaining({ mocked: "videoSample" }),
    );
  });

  it("Closes sample after adding", async () => {
    const closeSample = vi.fn();
    vi.mocked(VideoSample).mockImplementation(
      class {
        close = closeSample;
      },
    );

    const mockVideoFrame = { close: vi.fn() } as unknown as VideoFrame;
    const mockVideoSampleSource = new VideoSampleSource({});

    await addVideoSampleAndCloseFrame(mockVideoFrame, mockVideoSampleSource);

    expect(closeSample).toHaveBeenCalled();
  });

  it("Closes frameToEncode after adding", async () => {
    const mockVideoFrame = { close: vi.fn() } as unknown as VideoFrame;
    const mockVideoSampleSource = new VideoSampleSource({});

    await addVideoSampleAndCloseFrame(mockVideoFrame, mockVideoSampleSource);

    expect(mockVideoFrame.close).toHaveBeenCalled();
  });

  it("Closes sample and frameToEncode even if add throws", async () => {
    const closeSample = vi.fn();
    vi.mocked(VideoSample).mockImplementation(
      class {
        close = closeSample;
      },
    );

    const mockVideoFrame = { close: vi.fn() } as unknown as VideoFrame;
    const mockVideoSampleSource = new VideoSampleSource({});
    vi.mocked(mockVideoSampleSource.add).mockRejectedValue(
      new Error("add failed"),
    );

    await expect(
      addVideoSampleAndCloseFrame(mockVideoFrame, mockVideoSampleSource),
    ).rejects.toThrow();

    expect(closeSample).toHaveBeenCalled();
    expect(mockVideoFrame.close).toHaveBeenCalled();
  });
});

describe("addAudioSample", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Creates AudioSample from audio", async () => {
    const mockAudioData = { close: vi.fn() } as unknown as AudioData;
    const mockAudioSampleSource = new AudioSampleSource({});

    await addAudioSample(mockAudioData, mockAudioSampleSource);

    expect(AudioSample.prototype.constructor).toHaveBeenCalledWith(
      mockAudioData,
    );
  });

  it("Adds AudioSample to audioSampleSource", async () => {
    vi.mocked(AudioSample).mockImplementation(
      class {
        mocked = "audioSample";
        close = vi.fn();
      },
    );

    const mockAudioData = { close: vi.fn() } as unknown as AudioData;
    const mockAudioSampleSource = new AudioSampleSource({});

    await addAudioSample(mockAudioData, mockAudioSampleSource);

    expect(mockAudioSampleSource.add).toHaveBeenCalledWith(
      expect.objectContaining({ mocked: "audioSample" }),
    );
  });

  it("Closes sample after adding", async () => {
    const closeSample = vi.fn();
    vi.mocked(AudioSample).mockImplementation(
      class {
        close = closeSample;
      },
    );

    const mockAudioData = { close: vi.fn() } as unknown as AudioData;
    const mockAudioSampleSource = new AudioSampleSource({});

    await addAudioSample(mockAudioData, mockAudioSampleSource);

    expect(closeSample).toHaveBeenCalled();
  });

  it("Closes sample even if add throws", async () => {
    const closeSample = vi.fn();
    vi.mocked(AudioSample).mockImplementation(
      class {
        close = closeSample;
      },
    );

    const mockAudioData = { close: vi.fn() } as unknown as AudioData;
    const mockAudioSampleSource = new AudioSampleSource({});
    vi.mocked(mockAudioSampleSource.add).mockRejectedValue(
      new Error("add failed"),
    );

    await expect(
      addAudioSample(mockAudioData, mockAudioSampleSource),
    ).rejects.toThrow();

    expect(closeSample).toHaveBeenCalled();
  });
});
