import { describe, it, expect } from "vitest";
import { image_width_is_even } from "./code";

function mockImageBitmap(width: number, height: number): ImageBitmap {
  return { width, height, close: () => {} } as ImageBitmap;
}

describe("image_width_is_even", () => {
  it("returns true when width is even", () => {
    const image = mockImageBitmap(100, 80);
    expect(image_width_is_even(image)).toBe(true);
  });

  it("returns false when width is odd", () => {
    const image = mockImageBitmap(101, 80);
    expect(image_width_is_even(image)).toBe(false);
  });

  it("returns true when width is zero", () => {
    const image = mockImageBitmap(0, 0);
    expect(image_width_is_even(image)).toBe(true);
  });

  it("returns false when width is 1", () => {
    const image = mockImageBitmap(1, 1);
    expect(image_width_is_even(image)).toBe(false);
  });

  it("returns true for real ImageBitmap created from canvas", async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 200;
    canvas.height = 150;
    const bitmap = await createImageBitmap(canvas);
    expect(image_width_is_even(bitmap)).toBe(true);
    bitmap.close();
  });

  it("returns false for real ImageBitmap with odd width", async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 99;
    canvas.height = 50;
    const bitmap = await createImageBitmap(canvas);
    expect(image_width_is_even(bitmap)).toBe(false);
    bitmap.close();
  });
});
