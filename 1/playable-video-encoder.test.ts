import { describe, it, expect, vi, beforeEach } from "vitest";
import { PlayableVideoEncoder } from "./playable-video-encoder";
import {
  Output,
  Mp4OutputFormat,
  BufferTarget,
  VideoSampleSource,
  VideoSample,
  QUALITY_HIGH,
} from "mediabunny";

vi.mock("mediabunny", async () => {
  const actual =
    await vi.importActual<typeof import("mediabunny")>("mediabunny");

  return {
    ...actual,
    VideoSampleSource: vi.fn(
      class MockVideoSampleSource {
        constructor(options: unknown) {}
        add = vi.fn();
        close = vi.fn();
      },
    ),
    Output: vi.fn(
      class MockOutput {
        constructor(options: unknown) {}
        addVideoTrack = vi.fn();
        start = vi.fn();
        finalize = vi.fn();
      },
    ),
    Mp4OutputFormat: vi.fn(
      class MockMp4OutputFormat {
        constructor(options: unknown) {}
      },
    ),
    BufferTarget: vi.fn(
      class MockBufferTarget {
        constructor(options: unknown) {}
      },
    ),
    VideoSample: vi.fn(
      class MockVideoSample {
        constructor(image: unknown, options: unknown) {}
      },
    ),
  };
});

async function getImageBitmap(width: number, height: number): ImageBitmap {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "red";
  ctx.fillRect(0, 0, width, height);
  return await createImageBitmap(canvas);
}

describe("PlayableVideoEncoder", () => {
  describe("init", () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("Constructs bitmapSource correctly.", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();

      expect(VideoSampleSource.prototype.constructor).toHaveBeenCalledWith({
        codec: "avc",
        bitrate: QUALITY_HIGH,
      });
    });

    it("Constructs output correctly.", async () => {
      const mockFormat = { mocked: "format" };
      vi.mocked(Mp4OutputFormat).mockImplementation(
        class {
          mocked = "format";
        },
      );

      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();

      expect(Mp4OutputFormat.prototype.constructor).toHaveBeenCalledWith({
        fastStart: "in-memory",
      });
      expect(Output.prototype.constructor).toHaveBeenCalledWith(
        expect.objectContaining({
          format: mockFormat,
        }),
      );
      expect(BufferTarget.prototype.constructor).toHaveBeenCalled();
    });

    it("Calls addVideoTrack", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();

      expect(encoder.output.addVideoTrack).toHaveBeenCalled();
    });

    it("Calls start", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();

      expect(encoder.output.start).toHaveBeenCalled();
    });
  });

  describe("addFrame", () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("Adds correct VideoSample", async () => {
      const mockVideoSample = { mocked: "videoSample" };
      vi.mocked(VideoSample).mockImplementation(
        class {
          mocked = "videoSample";
        },
      );

      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      const addedBitMap = await getImageBitmap(100, 100);
      await encoder.addFrame(addedBitMap);

      expect(VideoSample.prototype.constructor).toHaveBeenCalledWith(
        addedBitMap,
        expect.objectContaining({
          timestamp: 0,
          duration: 1 / 60,
        }),
      );
      expect(encoder.bitmapSource.add).toHaveBeenCalledWith(mockVideoSample);
    });

    it("Adds correct VideoSample with different size", async () => {
      const mockVideoSample = { mocked: "videoSample" };
      vi.mocked(VideoSample).mockImplementation(
        class {
          mocked = "videoSample";
        },
      );
      const spyCreateImageBitmap = vi.spyOn(globalThis, "createImageBitmap");

      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      const addedBitMap = await getImageBitmap(50, 50);
      await encoder.addFrame(addedBitMap);

      expect(spyCreateImageBitmap).toHaveBeenCalledWith(addedBitMap, {
        resizeWidth: 100,
        resizeHeight: 100,
        resizeQuality: "high",
      });
    });

    it("Adds correct VideoSample multiple times", async () => {
      const mockVideoSample = { mocked: "videoSample" };
      vi.mocked(VideoSample).mockImplementation(
        class {
          mocked = "videoSample";
        },
      );

      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      const addedBitMap = await getImageBitmap(100, 100);
      await encoder.addFrame(addedBitMap);
      await encoder.addFrame(addedBitMap);

      expect(VideoSample.prototype.constructor).toHaveBeenNthCalledWith(
        1,
        addedBitMap,
        expect.objectContaining({
          timestamp: 0,
          duration: 1 / 60,
        }),
      );
      expect(VideoSample.prototype.constructor).toHaveBeenNthCalledWith(
        2,
        addedBitMap,
        expect.objectContaining({
          timestamp: 1 / 60,
          duration: 1 / 60,
        }),
      );
      expect(encoder.bitmapSource.add).toHaveBeenCalledTimes(2);
    });
  });

  describe("finalize", () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("Calls bitmapSource.close()", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      (encoder.output as any).target = { buffer: new ArrayBuffer(0) };
      await encoder.finalize();

      expect(encoder.bitmapSource.close).toHaveBeenCalled();
    });

    it("Calls output.finalize()", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      (encoder.output as any).target = { buffer: new ArrayBuffer(0) };
      await encoder.finalize();

      expect(encoder.output.finalize).toHaveBeenCalled();
    });

    it("Returns a Blob of type video/mp4", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      (encoder.output as any).target = { buffer: new ArrayBuffer(0) };
      const blob = await encoder.finalize();

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe("video/mp4");
    });

    it("Returns a Blob containing the buffer from output.target", async () => {
      const testData = new Uint8Array([10, 20, 30, 40]);
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      (encoder.output as any).target = { buffer: testData.buffer };
      const blob = await encoder.finalize();

      const resultBuffer = await blob.arrayBuffer();
      expect(new Uint8Array(resultBuffer)).toEqual(testData);
    });
  });

  describe("close", () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("Calls bitmapSource.close()", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      const bitmapSource = encoder.bitmapSource;
      encoder.close();

      expect(bitmapSource.close).toHaveBeenCalled();
    });

    it("Removes bitmapSource field", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      encoder.close();

      expect(encoder.bitmapSource).toBeUndefined();
    });

    it("Removes output field", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();
      encoder.close();

      expect(encoder.output).toBeUndefined();
    });
  });
});
