import { describe, it, expect, vi } from "vitest";
import { PlayableVideoEncoder } from "./playable-video-encoder";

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
    it("Initialize width and height by reshaped odd-sized ImageBitmap", async () => {
      const bitmap = await getImageBitmap(101, 101);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();

      expect(encoder.width).toBe(102);
      expect(encoder.height).toBe(102);
      expect(encoder.fps).toBe(60);
      expect(encoder.output.state).toBe("started");
    });

    it("Initialize width and height by even-sized ImageBitmap", async () => {
      const bitmap = await getImageBitmap(100, 100);
      const encoder = new PlayableVideoEncoder(bitmap, 60);
      await encoder.init();

      expect(encoder.width).toBe(100);
      expect(encoder.height).toBe(100);
      expect(encoder.fps).toBe(60);
      expect(encoder.output.state).toBe("started");
    });
  });
});
