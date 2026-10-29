import { describe, it, expect } from "vitest";
import { toSafeVideoEmbed } from "./video-embed";

const ID = "dQw4w9WgXcQ";

describe("toSafeVideoEmbed", () => {
  it("converts youtube watch links to youtube-nocookie", () => {
    expect(toSafeVideoEmbed(`https://www.youtube.com/watch?v=${ID}`)).toBe(`https://www.youtube-nocookie.com/embed/${ID}`);
  });
  it("converts youtu.be links and keeps start time", () => {
    expect(toSafeVideoEmbed(`https://youtu.be/${ID}?t=90`)).toBe(`https://www.youtube-nocookie.com/embed/${ID}?start=90`);
    expect(toSafeVideoEmbed(`https://youtu.be/${ID}?t=1m30s`)).toBe(`https://www.youtube-nocookie.com/embed/${ID}?start=90`);
  });
  it("accepts youtube-nocookie embeds", () => {
    expect(toSafeVideoEmbed(`https://www.youtube-nocookie.com/embed/${ID}`)).toBe(`https://www.youtube-nocookie.com/embed/${ID}`);
  });
  it("accepts vimeo player videos", () => {
    expect(toSafeVideoEmbed("https://player.vimeo.com/video/76979871")).toBe("https://player.vimeo.com/video/76979871");
  });
  it.each([
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    `//www.youtube.com/watch?v=${ID}`,
    `http://www.youtube.com/watch?v=${ID}`,
    `https://evil.com/embed/${ID}`,
    `https://www.youtube.com.evil.com/watch?v=${ID}`,
    `https://www.youtube-nocookie.com:8443/embed/${ID}`,
    "https://www.youtube.com/watch?v=bad",
    "https://vimeo.com/76979871",
    "https://player.vimeo.com/video/abc",
    "not a url",
    "",
  ])("rejects %s", (url) => {
    expect(toSafeVideoEmbed(url)).toBeNull();
  });
  it("rejects null/undefined", () => {
    expect(toSafeVideoEmbed(null)).toBeNull();
    expect(toSafeVideoEmbed(undefined)).toBeNull();
  });
});
