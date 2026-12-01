import { afterEach, describe, expect, it, vi } from "vitest";
import {
  initializeAnalytics,
  isValidGaMeasurementId,
  trackContactClick,
  trackGenerateLead,
} from "./analytics";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GA4 configuration", () => {
  it("accepts GA4 measurement IDs but rejects stream IDs and malformed values", () => {
    expect(isValidGaMeasurementId("G-ABC1234567")).toBe(true);
    expect(isValidGaMeasurementId("16450767139")).toBe(false);
    expect(isValidGaMeasurementId("G-TOO-SHORT")).toBe(false);
    expect(isValidGaMeasurementId(undefined)).toBe(false);
  });

  it("initializes GA4 only once", () => {
    const appendChild = vi.fn();
    vi.stubGlobal("navigator", { doNotTrack: null, globalPrivacyControl: false });
    vi.stubGlobal("window", {});
    vi.stubGlobal("document", {
      getElementById: vi.fn(() => null),
      createElement: vi.fn(() => ({})),
      head: { appendChild },
    });

    expect(initializeAnalytics("g-abc1234567")).toBe(true);
    expect(initializeAnalytics("G-ABC1234567")).toBe(true);
    expect(appendChild).toHaveBeenCalledOnce();
    expect(window.dataLayer).toHaveLength(2);
    const configCommand = window.dataLayer?.[1] as ArrayLike<unknown>;
    expect(Array.from(configCommand)).toEqual([
      "config",
      "G-ABC1234567",
      {
        allow_ad_personalization_signals: false,
        allow_google_signals: false,
      },
    ]);
  });

  it("does not initialize when a privacy signal opts out", () => {
    vi.stubGlobal("navigator", { doNotTrack: "1", globalPrivacyControl: false });
    vi.stubGlobal("window", {});

    expect(initializeAnalytics("G-ABC1234567")).toBe(false);
    expect(window.gtag).toBeUndefined();
  });
});

describe("analytics events", () => {
  it("sends only non-sensitive contact parameters", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    trackContactClick("email", "contact_list");

    expect(gtag).toHaveBeenCalledWith("event", "contact_click", {
      contact_method: "email",
      ui_location: "contact_list",
    });
  });

  it("attaches a well-formed article slug to the lead event", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    trackGenerateLead({ articleSlug: "payment-succeeded-application-reported-failure" });

    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", {
      enquiry_source: "contact_form",
      article_slug: "payment-succeeded-application-reported-failure",
    });
  });

  it("never sends a malformed article slug", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    trackGenerateLead({ articleSlug: "Jane Doe <jane@example.com>" });

    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", {
      enquiry_source: "contact_form",
    });
  });

  it("sends the lead event with its source", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    trackGenerateLead();

    expect(gtag).toHaveBeenCalledOnce();
    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", {
      enquiry_source: "contact_form",
    });
  });
});
