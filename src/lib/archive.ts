import type { NotebookPost } from "./posts.ts";

export const ARCHIVE_PAGE_SIZE = 30;
export const HOME_NOTE_LIMIT = 10;

export const newestFirst = (posts: NotebookPost[]) => [...posts].sort(
  (first, second) => second.data.date.getTime() - first.data.date.getTime() || first.id.localeCompare(second.id)
);

export const pageCount = (count: number) => Math.max(1, Math.ceil(count / ARCHIVE_PAGE_SIZE));
export function archiveSlice<T>(posts: T[], page: number) {
  return posts.slice((page - 1) * ARCHIVE_PAGE_SIZE, page * ARCHIVE_PAGE_SIZE);
}

export function paginationItems(total: number, current: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = [...new Set([1, current - 1, current, current + 1, total])]
    .filter(page => page >= 1 && page <= total).sort((a, b) => a - b);
  return pages.flatMap((page, index) => index > 0 && page - pages[index - 1] > 1
    ? ["ellipsis" as const, page] : [page]);
}
