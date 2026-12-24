const PRODUCT_IMAGES_PATH = "/images";

/**
 * The API provides the product image URL as an identifier. Product images are
 * bundled with the frontend, so only the URL's filename is used to resolve the
 * corresponding public asset.
 */
export function getProductImageUrl(imageUrl: string): string {
  const imagePath = imageUrl.trim();
  const pathname = imagePath.match(/^https?:\/\/[^/]+(\/[^?#]*)/i)?.[1]
    ?? imagePath.split(/[?#]/, 1)[0];
  const filename = pathname.split("/").filter(Boolean).pop();

  return filename
    ? `${PRODUCT_IMAGES_PATH}/${encodeURIComponent(decodeURIComponent(filename))}`
    : "/images/hero-jewelry.webp";
}
