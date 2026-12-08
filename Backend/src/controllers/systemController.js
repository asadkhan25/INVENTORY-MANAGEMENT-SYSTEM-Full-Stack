import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let pkgVersion = "1.0.0";
try {
  const pkgPath = path.join(__dirname, "../../package.json");
  const pkg = JSON.parse(await fs.readFile(pkgPath, "utf-8"));
  if (pkg?.version) pkgVersion = pkg.version;
} catch {
  pkgVersion = "1.0.0";
}

export const getSystemInfo = async (req, res) => {
  try {
    let jsonData = null;
    try {
      const filePath = path.join(__dirname, "../data/largeFile.json");
      const data = await fs.readFile(filePath, "utf-8");
      jsonData = JSON.parse(data);
    } catch {
      jsonData = { environment: process.env.VERCEL ? "vercel" : "local" };
    }

    res.json({
      message: "System Info retrieved successfully",
      version: pkgVersion,
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "development",
      data: jsonData,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
