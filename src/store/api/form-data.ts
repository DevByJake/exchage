/**
 * Builds the backend's multipart format (API_WEBSITE.md §1): file fields plus an
 * optional `data` field holding the JSON body as a string.
 */
export function toMultipart(files: Record<string, File | File[] | null | undefined>, data?: Record<string, unknown>) {
  const form = new FormData();
  for (const [field, value] of Object.entries(files)) {
    if (!value) continue;
    for (const file of Array.isArray(value) ? value : [value]) form.append(field, file);
  }
  if (data) {
    const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
    if (Object.keys(clean).length > 0) form.append("data", JSON.stringify(clean));
  }
  return form;
}
