import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";

import {
  processProfilePicture,
  IMAGE_LIMITS,
} from "../src/utils/imageProcessor.js";

const createImage = async (format = "png") => {
  const buffer = await sharp({
    create: {
      width: 400,
      height: 300,
      channels: 3,
      background: "#16803D",
    },
  })
    .toFormat(format)
    .toBuffer();

  return `data:image/${format};base64,${buffer.toString("base64")}`;
};

test("Converts PNG into a 256x256 WebP image", async () => {
  const image = await createImage();

  const result = await processProfilePicture(image);

  assert.ok(result.startsWith("data:image/webp;base64,"));

  const buffer = Buffer.from(
    result.split(",")[1],
    "base64"
  );

  const metadata = await sharp(buffer).metadata();

  assert.equal(metadata.format, "webp");
  assert.equal(metadata.width, 256);
  assert.equal(metadata.height, 256);

  assert.ok(
    buffer.length <= IMAGE_LIMITS.MAX_OUTPUT_BYTES
  );
});

test("Accepts JPEG images", async () => {
  const image = await createImage("jpeg");

  const result = await processProfilePicture(image);

  assert.ok(result.startsWith("data:image/webp;base64,"));
});

test("Accepts WebP images", async () => {
  const image = await createImage("webp");

  const result = await processProfilePicture(image);

  assert.ok(result.startsWith("data:image/webp;base64,"));
});

test("Rejects missing image data", async () => {
  await assert.rejects(
    () => processProfilePicture(null),
    (error) => error.statusCode === 400
  );
});

test("Rejects external image URLs", async () => {
  await assert.rejects(
    () => processProfilePicture("https://example.com/image.png"),
    (error) => error.statusCode === 400
  );
});

test("Rejects unsupported image formats", async () => {
  await assert.rejects(
    () => processProfilePicture("data:image/gif;base64,AAAA"),
    (error) => error.statusCode === 400
  );
});

test("Rejects malformed image data", async () => {
  await assert.rejects(
    () => processProfilePicture("data:image/png;base64,INVALID!"),
    (error) => error.statusCode === 400
  );
});

test("Rejects fake PNG files", async () => {
  const fake = Buffer.from("Not an image").toString("base64");

  await assert.rejects(
    () => processProfilePicture(
      `data:image/png;base64,${fake}`
    ),
    (error) => error.statusCode === 400
  );
});

test("Rejects mismatched image formats", async () => {
  const image = await createImage("png");

  const modified = image.replace(
    "image/png",
    "image/jpeg"
  );

  await assert.rejects(
    () => processProfilePicture(modified),
    (error) => error.statusCode === 400
  );
});

test("Rejects oversized image data", async () => {
  const oversized = Buffer.alloc(
    IMAGE_LIMITS.MAX_INPUT_BYTES + 1
  ).toString("base64");

  await assert.rejects(
    () => processProfilePicture(
      `data:image/png;base64,${oversized}`
    ),
    (error) => error.statusCode === 413
  );
});

test("Rejects excessive image dimensions", async () => {
  const buffer = await sharp({
    create: {
      width: 2100,
      height: 2100,
      channels: 3,
      background: "#16803D",
    },
  })
    .png()
    .toBuffer();

  await assert.rejects(
    () => processProfilePicture(
      `data:image/png;base64,${buffer.toString("base64")}`
    ),
    (error) => error.statusCode === 400
  );
});