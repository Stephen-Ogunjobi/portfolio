import { afterEach, describe, expect, it, vi } from "vitest";
import { CONTACT_FORM_URL, submitContactForm } from "./contact";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("submitContactForm", () => {
  it("records one lead after a confirmed successful submission", async () => {
    const gtag = vi.fn();
    const fetcher = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("window", { gtag });

    const formData = new FormData();
    formData.set("name", "Test submission");
    await submitContactForm(formData, fetcher);

    expect(fetcher).toHaveBeenCalledOnce();
    expect(fetcher).toHaveBeenCalledWith(CONTACT_FORM_URL, {
      method: "POST",
      body: formData,
    });
    expect(gtag).toHaveBeenCalledOnce();
    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", {
      enquiry_source: "contact_form",
    });
  });

  it("attributes the lead to the article the visitor came from", async () => {
    const gtag = vi.fn();
    const fetcher = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("window", { gtag });

    await submitContactForm(new FormData(), fetcher, { articleSlug: "ai-built-app-production-readiness" });

    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", {
      enquiry_source: "contact_form",
      article_slug: "ai-built-app-production-readiness",
    });
  });

  it("does not record a lead when the provider rejects the submission", async () => {
    const gtag = vi.fn();
    const fetcher = vi.fn(async () => new Response(null, { status: 500 }));
    vi.stubGlobal("window", { gtag });

    await expect(submitContactForm(new FormData(), fetcher)).rejects.toThrow(
      "Failed to send message",
    );
    expect(gtag).not.toHaveBeenCalled();
  });

  it("does not record a lead after a network failure", async () => {
    const gtag = vi.fn();
    const fetcher = vi.fn(async () => {
      throw new Error("Network unavailable");
    });
    vi.stubGlobal("window", { gtag });

    await expect(submitContactForm(new FormData(), fetcher)).rejects.toThrow(
      "Network unavailable",
    );
    expect(gtag).not.toHaveBeenCalled();
  });
});
