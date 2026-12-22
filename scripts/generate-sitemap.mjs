import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();

async function getApiUrl() {
  if (process.env.VITE_API_URL) return process.env.VITE_API_URL.replace(/\/+$/, "");

  for (const fileName of [".env.production", ".env.local", ".env"]) {
    try {
      const content = await readFile(path.join(root, fileName), "utf8");
      const match = content.match(/^\s*VITE_API_URL\s*=\s*["']?([^"'\r\n]+)\b["']?/m);
      if (match) return match[1].replace(/\/+$/, "");
    } catch {
      // Continue checking the remaining environment files.
    }
  }

  return null;
}

const publicUrls = [
  "https://aznaoure.com/",
  "https://aznaoure.com/about",
  "https://aznaoure.com/collections",
  "https://aznaoure.com/contact",
];

const apiUrl = await getApiUrl();

if (apiUrl) {
  try {
    const response = await fetch(`${apiUrl}/api/products/`);
    if (response.ok) {
      const products = await response.json();
      for (const product of products) {
        if (product?.id != null) {
          publicUrls.push(`https://aznaoure.com/product/${encodeURIComponent(String(product.id))}`);
        }
      }
    }
  } catch {
    // Keep the public route URLs as a safe fallback.
  }
}

const uniqueUrls = [...new Set(publicUrls)].sort((a, b) => a.localeCompare(b));
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${uniqueUrls
  .map((url) => `  <url><loc>${url}</loc></url>`)
  .join("\n")}\n</urlset>\n`;

await writeFile(path.join(root, "dist", "sitemap.xml"), xml);
