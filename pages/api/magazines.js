import { getMagazines } from "../../lib/magazines";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method Not Allowed" });
  }
  try {
    const files = await getMagazines();
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json(files);
  } catch (error) {
    // Never send the raw error back: it contains the request URL with the API key.
    console.error("Error fetching magazines from Google Drive:", error?.message);
    return res.status(502).json({ message: "Arşiv şu an yüklenemedi." });
  }
}
