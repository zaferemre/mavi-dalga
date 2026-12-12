import axios from "axios";

const API_KEY = process.env.GOOGLE_DRIVE_API_KEY;
const PDF_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;
const THUMBNAIL_FOLDER_ID = process.env.GOOGLE_DRIVE_THUMBNAIL_FOLDER_ID;

const driveList = (folderId, fields) =>
  axios.get("https://www.googleapis.com/drive/v3/files", {
    params: {
      q: `'${folderId}' in parents and trashed = false`,
      fields: `files(${fields})`,
      pageSize: 1000,
      key: API_KEY,
    },
    timeout: 10000,
  });

export async function loadMagazines() {
  const [pdfResponse, thumbResponse] = await Promise.all([
    driveList(PDF_FOLDER_ID, "id, name, createdTime"),
    driveList(THUMBNAIL_FOLDER_ID, "id, name"),
  ]);

  const thumbnailMap = {};
  thumbResponse.data.files.forEach((file) => {
    const baseName = file.name.replace(".png", "").trim();
    thumbnailMap[baseName] = `https://drive.google.com/uc?export=view&id=${file.id}`;
  });

  return pdfResponse.data.files
    .sort((a, b) => new Date(b.createdTime) - new Date(a.createdTime))
    .map((pdf) => {
      const baseName = pdf.name.replace(".pdf", "").trim();
      return {
        name: pdf.name,
        url: `https://drive.google.com/uc?export=download&id=${pdf.id}`,
        thumbnail: thumbnailMap[baseName] || "/default-thumbnail.jpeg",
      };
    });
}


/** Same list the archive shows (the "Arşiv Kapak" cover image is not an issue). */
export const visibleMagazines = (files) =>
  (Array.isArray(files) ? files : []).filter(
    (m) => (m?.name || "").trim().toLocaleLowerCase("tr-TR") !== "arşiv kapak"
  );

// Drive listings change rarely: one cached copy per server instance for an hour.
const TTL_MS = 60 * 60 * 1000;
let cache = { at: 0, files: null };
let inflight = null;

/** Cached list; falls back to the last good copy if Drive fails. */
export async function getMagazines() {
  if (cache.files && Date.now() - cache.at < TTL_MS) return cache.files;
  try {
    inflight = inflight || loadMagazines().finally(() => (inflight = null));
    cache = { at: Date.now(), files: await inflight };
    return cache.files;
  } catch (error) {
    if (cache.files) return cache.files;
    throw error;
  }
}
