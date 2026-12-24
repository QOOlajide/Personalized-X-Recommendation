interface TimelineParams {
  limit: number;
  cursor?: string;
}

interface TimelinePage {
  feed: unknown[];
  cursor?: string;
}

/**
 * Retrieve one page using an already-authenticated Bluesky client.
 * The response is raw ingestion input, not approved Shift feed content.
 */
export async function getTimelinePage(
  requestTimeline: (params: TimelineParams) => Promise<unknown>,
  cursor?: string,
  limit = 50
): Promise<TimelinePage> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new RangeError("Timeline limit must be an integer between 1 and 100");
  }

  const data = await requestTimeline({
    limit,
    ...(cursor !== undefined ? { cursor } : {}),
  });

  if (typeof data !== "object" || data === null) {
    throw new Error("Invalid Bluesky timeline response");
  }

  const { feed, cursor: nextCursor } = data as Record<string, unknown>;

  if (!Array.isArray(feed) ||
      (nextCursor !== undefined && typeof nextCursor !== "string")) {
    throw new Error("Invalid Bluesky timeline response");
  }

  return {
    feed,
    ...(typeof nextCursor === "string" ? { cursor: nextCursor } : {}),
  };
}
