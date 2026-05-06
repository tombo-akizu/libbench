import { describe, it, expect, vi, beforeEach } from "vitest";
import { Output, VideoSampleSource } from "mediabunny";
import {
  makeOutputWithCleanup,
  makeVideoSampleSourceCleanup,
} from "./mediabunny-cleanups.ts";

vi.mock("mediabunny", async () => {
  const actual =
    await vi.importActual<typeof import("mediabunny")>("mediabunny");

  return {
    ...actual,
    Output: vi.fn(
      class MockOutput {
        state = "running";
        constructor(options: unknown) {}
        cancel = vi.fn();
        finalize = vi.fn();
      },
    ),
    VideoSampleSource: vi.fn(
      class MockVideoSampleSource {
        constructor(options: unknown) {}
        close = vi.fn();
      },
    ),
  };
});

describe("makeOutputWithCleanup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Creates Output from options", () => {
    const options = { mocked: "options" };

    makeOutputWithCleanup(options);
    expect(Output.prototype.constructor).toHaveBeenCalledWith(options);
  });

  it("Returns the created Output as output property", () => {
    const options = { mocked: "options" };
    const { output } = makeOutputWithCleanup(options);

    expect(output).toBeInstanceOf(Output);
  });

  it("Returns an object with Symbol.dispose", () => {
    const options = { mocked: "options" };
    const result = makeOutputWithCleanup(options);

    expect(result[Symbol.dispose]).toBeTypeOf("function");
  });

  it("Calls output.cancel() when state is not finalized or canceled", () => {
    const options = { mocked: "options" };
    const { output, [Symbol.dispose]: dispose } =
      makeOutputWithCleanup(options);
    (output as any).state = "running";

    dispose();

    expect(output.cancel).toHaveBeenCalled();
  });

  it("Does not call output.cancel() when state is finalized", () => {
    const options = { mocked: "options" };
    const { output, [Symbol.dispose]: dispose } =
      makeOutputWithCleanup(options);
    (output as any).state = "finalized";

    dispose();

    expect(output.cancel).not.toHaveBeenCalled();
  });

  it("Does not call output.cancel() when state is canceled", () => {
    const options = { mocked: "options" };
    const { output, [Symbol.dispose]: dispose } =
      makeOutputWithCleanup(options);
    (output as any).state = "canceled";

    dispose();

    expect(output.cancel).not.toHaveBeenCalled();
  });
});

describe("makeVideoSampleSourceCleanup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Creates VideoSampleSource from encodingConfig", () => {
    const config = { mocked: "config" };
    makeVideoSampleSourceCleanup(config);

    expect(VideoSampleSource.prototype.constructor).toHaveBeenCalledWith(
      config,
    );
  });

  it("Returns the created VideoSampleSource as videoSampleSource property", () => {
    const config = { mocked: "config" };
    const { videoSampleSource } = makeVideoSampleSourceCleanup(config);

    expect(videoSampleSource).toBeInstanceOf(VideoSampleSource);
  });

  it("Returns an object with Symbol.dispose", () => {
    const config = { mocked: "config" };
    const result = makeVideoSampleSourceCleanup(config);

    expect(result[Symbol.dispose]).toBeTypeOf("function");
  });

  it("Calls videoSampleSource.close() on Symbol.dispose", () => {
    const config = { mocked: "config" };
    const { videoSampleSource, [Symbol.dispose]: dispose } =
      makeVideoSampleSourceCleanup(config);

    dispose();

    expect(videoSampleSource.close).toHaveBeenCalled();
  });
});
