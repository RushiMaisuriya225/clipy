import { describe, expect, it } from "vitest";
import { preferredWebcamDeviceId } from "../src/lib/webcamDevices";

const obsbot = { id: "obsbot", name: "OBSBOT Tiny 2 StreamCamera" };
const facetime = { id: "facetime", name: "FaceTime HD Camera" };
const obsVirtual = { id: "obs", name: "OBS Virtual Camera" };

describe("preferredWebcamDeviceId", () => {
  it("keeps a saved camera that is still present", () => {
    expect(preferredWebcamDeviceId([obsbot, facetime], "facetime")).toBe("facetime");
  });

  it("falls back when the saved camera is gone", () => {
    expect(preferredWebcamDeviceId([obsbot, facetime], "removed")).toBe("obsbot");
  });

  it("prefers an OBSBOT over the built-in camera", () => {
    expect(preferredWebcamDeviceId([obsbot, facetime], null)).toBe("obsbot");
  });

  it("skips OBS's virtual camera", () => {
    expect(preferredWebcamDeviceId([obsVirtual, facetime], null)).toBe("facetime");
    expect(preferredWebcamDeviceId([{ id: "a", name: "OBS-Camera" }, facetime], null)).toBe("facetime");
    expect(preferredWebcamDeviceId([{ id: "a", name: "OBS Camera" }, facetime], null)).toBe("facetime");
  });

  it("returns the only camera even when it is the OBS virtual one", () => {
    expect(preferredWebcamDeviceId([obsVirtual], null)).toBe("obs");
  });

  it("returns null for an empty list", () => {
    expect(preferredWebcamDeviceId([], null)).toBe(null);
    expect(preferredWebcamDeviceId([], "facetime")).toBe(null);
  });
});
