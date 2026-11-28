import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { trackEvent, trackPageView, trackWaitlistSignup, GA_MEASUREMENT_ID } from "./analytics";

describe("analytics", () => {
  beforeEach(() => {
    delete window.gtag;
    window.dataLayer = [];
  });
  afterEach(() => vi.restoreAllMocks());

  it("uses the SwiftSend GA4 measurement ID (or env override)", () => {
    expect(GA_MEASUREMENT_ID).toMatch(/^G-/);
  });

  it("trackEvent is a safe no-op when gtag isn't loaded", () => {
    expect(() => trackEvent("generate_lead", { method: "waitlist" })).not.toThrow();
  });

  it("trackEvent forwards name + params to gtag", () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    trackEvent("generate_lead", { method: "waitlist" });
    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", { method: "waitlist" });
  });

  it("trackPageView sends a GA4 page_view", () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    trackPageView("/waitlist");
    expect(gtag).toHaveBeenCalledWith(
      "event",
      "page_view",
      expect.objectContaining({ page_path: "/waitlist" }),
    );
  });

  it("trackWaitlistSignup sends GA4 generate_lead WITHOUT any email/PII", () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    trackWaitlistSignup({ already_registered: false });
    const call = gtag.mock.calls.find((c) => c[1] === "generate_lead");
    expect(call).toBeTruthy();
    expect(call[2]).toMatchObject({ method: "waitlist" });
    expect(JSON.stringify(call)).not.toMatch(/@/); // no email address anywhere
  });
});
