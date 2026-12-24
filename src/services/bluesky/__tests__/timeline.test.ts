import { describe, expect, it, vi } from "vitest";
import { getTimelinePage } from "../timeline";

describe("getTimelinePage", () => {
  it("returns a page and its next cursor", async () => {
    const feed = [{ post: { uri: "at://did:plc:example/app.bsky.feed.post/abc" } }];
    const request = vi.fn().mockResolvedValue({ feed, cursor: "next" });

    await expect(getTimelinePage(request)).resolves.toEqual({ feed, cursor: "next" });
    expect(request).toHaveBeenCalledWith({ limit: 50 });
  });

  it("passes a previous cursor and the requested limit", async () => {
    const request = vi.fn().mockResolvedValue({ feed: [] });
    await expect(getTimelinePage(request, "next", 30)).resolves.toEqual({ feed: [] });
    expect(request).toHaveBeenCalledWith({ cursor: "next", limit: 30 });
  });

  it.each([0, 101, 1.5, NaN])("rejects an invalid limit (%s) before requesting", async (limit) => {
    const request = vi.fn();
    await expect(getTimelinePage(request, undefined, limit)).rejects.toThrow(RangeError);
    expect(request).not.toHaveBeenCalled();
  });

  it.each([null, {}, { feed: {} }, { feed: [], cursor: 1 }])(
    "rejects an invalid response (%j)",
    async (body) => {
      const request = vi.fn().mockResolvedValue(body);
      await expect(getTimelinePage(request)).rejects.toThrow("Invalid Bluesky timeline response");
    }
  );

  it("propagates an authentication or network failure instead of reporting an empty feed", async () => {
    const request = vi.fn().mockRejectedValue(new Error("Unauthorized"));
    await expect(getTimelinePage(request)).rejects.toThrow("Unauthorized");
  });
});
