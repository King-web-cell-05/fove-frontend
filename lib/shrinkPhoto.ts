// The API makes photos this size anyway. Doing it before the upload saves mobile
// data, and keeps large photos under the limits of the servers in between.
const MAX_EDGE = 2048;
const SMALL_ENOUGH = 2 * 1024 * 1024;

/** Returns the same file when it is already small or the browser cannot read it. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  if (file.size <= SMALL_ENOUGH) return file;

  try {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext("2d");
    if (!context) return file;
    // JPEG has no transparency, so see-through areas become white
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();

    const small = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/jpeg", 0.9)
    );
    return small && small.size < file.size ? small : file;
  } catch {
    return file;
  }
}
