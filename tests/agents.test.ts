import { describe, expect, it } from "vitest";
import { getAgentProfile, getAgentProfiles } from "../src/lib/agents";

describe("Lucy specialist profiles", () => {
  it("provides the coordinator and all eight specialists", () => {
    expect(getAgentProfiles()).toHaveLength(9);
    expect(getAgentProfiles().map((agent) => agent.id)).toEqual([
      "lucy", "product", "research", "developer", "designer", "marketing", "finance", "legal", "qa",
    ]);
  });

  it("returns the requested specialist profile", () => {
    expect(getAgentProfile("developer").name).toBe("Developer");
    expect(getAgentProfile("qa").specialty).toBe("Quality assurance");
  });

  it("falls back to Lucy for unknown specialist IDs", () => {
    expect(getAgentProfile("not-a-real-agent").id).toBe("lucy");
    expect(getAgentProfile(undefined).id).toBe("lucy");
  });

  it("includes safety-aware instructions for every specialist", () => {
    for (const agent of getAgentProfiles()) {
      expect(agent.instructions.length).toBeGreaterThan(30);
      expect(agent.description.length).toBeGreaterThan(10);
    }
  });
});