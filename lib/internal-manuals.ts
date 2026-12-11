export const internalManualEdition = "us-premium-2.2-zhtw-v1.1-draft";
export const internalBooks = ["site", "installation", "operation"] as const;
export type InternalBook = (typeof internalBooks)[number];

export function internalBook(value: unknown) {
  return internalBooks.find(book => book === value);
}

export function internalBookPath(book: InternalBook) {
  return "/api/internal-manuals/" + book + "/";
}
