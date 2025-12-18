import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

// __filename/__dirname setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read package.json dynamically
const pkgPath = path.join(__dirname, "../../package.json");
const pkg = JSON.parse(await fs.readFile(pkgPath, "utf-8"));

export const getSystemInfo = async (req, res) => {
  const startTime =  Date.now()
  console.log("Function GetSystemInfo start Time",startTime)    
  try {
    const filePath = path.join(__dirname, "../data/largeFile.json");

    // Event-loop logging
    console.log("Start setTimeout");
    setTimeout(() => console.log("setTimeout fired"), 0);

    console.log("Start setImmediate");
    setImmediate(() => console.log("setImmediate fired"));

    console.log("Start Promise");
    Promise.resolve().then(() => console.log("Promise resolved"));

    // Read large JSON asynchronously
    const data = await fs.readFile(filePath, "utf-8");
    const jsonData = JSON.parse(data);

    res.json({
      message: "System Info retrieved successfully",
      version: pkg.version,   // Use version from package.json
      data: jsonData
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  const endTime =  Date.now()
  console.log("Function GetSystemInfo End Time",endTime)
  console.log("Function GetSystemInfo Total Time Taken",endTime - startTime)    
};
