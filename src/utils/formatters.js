// =============================================================
// formatters.js
// Small functions used to display prices and dates nicely.
// =============================================================

// 1290 -> "€1,290"
export function formatPrice(amount) {
  const value = Number(amount);
  if (Number.isNaN(value)) {
    return "€0";
  }
  return "€" + value.toLocaleString("en-GB");
}

// "2027-05-14" -> "14 May 2027"
export function formatDate(dateString) {
  if (typeof dateString !== "string" || dateString.length < 10) {
    return "";
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = dateString.substring(0, 10).split("-");
  const monthName = months[Number(parts[1]) - 1];

  return Number(parts[2]) + " " + monthName + " " + parts[0];
}

// "2026-11-20T16:05:00.000Z" -> "20 Nov 2026"
export function formatDateTime(isoString) {
  return formatDate(String(isoString || "").substring(0, 10));
}

// Path of the image used when a picture cannot be loaded
export const PLACEHOLDER_IMAGE = "/images/placeholder.svg";

// Used with @error on <img>: replaces a broken image by the placeholder
export function useFallbackImage(event) {
  if (!event.target.src.endsWith(PLACEHOLDER_IMAGE)) {
    event.target.src = PLACEHOLDER_IMAGE;
  }
}
