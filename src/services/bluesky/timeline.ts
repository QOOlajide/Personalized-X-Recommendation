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

  if (data === null) {
    throw new Error("Bluesky timeline response was null");
  }

  if (typeof data !== "object") {
    throw new Error("Bluesky timeline response must be an object");
  }

  const { feed, cursor: nextCursor } = data as Record<string, unknown>;

  if (!Array.isArray(feed)) {
    throw new Error("Bluesky timeline feed must be an array");
  }

  if (nextCursor !== undefined && typeof nextCursor !== "string") {
    throw new Error("Bluesky timeline cursor must be a string");
  }

  return {
    feed,
    ...(typeof nextCursor === "string" ? { cursor: nextCursor } : {}),
  };
}
