import { describe, expect, it } from "vitest";
import { getArtifactKind, MAX_UPLOAD_BYTES } from "../src/lib/storage";

describe("private file storage rules", () => {
  it("enforces the 10 MB upload ceiling", () => {
    expect(MAX_UPLOAD_BYTES).toBe(10 * 1024 * 1024);
  });

  it("classifies images and spreadsheets", () => {
    expect(getArtifactKind("image/png", "diagram.png")).toBe("image");
    expect(getArtifactKind("text/csv", "data.csv")).toBe("spreadsheet");
  });

  it("classifies code and common documents", () => {
    expect(getArtifactKind("application/json", "config.json")).toBe("code");
    expect(getArtifactKind("application/pdf", "brief.pdf")).toBe("document");
  });
});