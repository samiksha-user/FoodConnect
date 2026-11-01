import "dotenv/config";
import ImageKit, { toFile } from "@imagekit/nodejs";

const imagekit = new ImageKit({
  privateKey: process.env["IMAGEKIT_PRIVATE_KEY"], // This is the default and can be omitted
});

// buffer comes from multer memoryStorage (req.file.buffer)
export async function uploadFile(buffer, originalName = "image.jpg") {
  const fileName = `${Date.now()}-${originalName}`;
  // SDK v7 does NOT accept a raw Buffer — it must be wrapped with toFile().
  // Passing raw Buffer makes ImageKit API return 400 "Your request is missing file".
  const file = await toFile(buffer, originalName);
  const result = await imagekit.files.upload({
    file,
    fileName,
    folder: "/food-donations",
  });
  return result; // contains .url, .fileId, etc.
}

export default uploadFile;
