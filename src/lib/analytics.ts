const GA_SCRIPT_ID = "google-analytics";
const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{10}$/i;

type ContactMethod = "email" | "github" | "tiktok";
type ContactLocation = "hero_socials" | "contact_list" | "contact_copy_button";

type AnalyticsEventMap = {
  generate_lead: {
    enquiry_source: "contact_form";
    /** Set when the visitor reached the contact form from an article. */
    article_slug?: string;
  };
  contact_click: {
    contact_method: ContactMethod;
    ui_location: ContactLocation;
  };
};

declare global {
  interface Navigator {
    globalPrivacyControl?: boolean;
  }

  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    googleAnalyticsMeasurementId?: string;
  }
}

export function isValidGaMeasurementId(value: string | undefined): value is string {
  return GA_MEASUREMENT_ID_PATTERN.test(value?.trim() ?? "");
}

function analyticsAllowed() {
  return navigator.globalPrivacyControl !== true && navigator.doNotTrack !== "1";
}

/**
 * Loads GA4 once when a valid public measurement ID is configured.
 * GA4's config call records the initial page view. SPA history page views should
 * be handled by GA4 Enhanced Measurement so they are not also emitted here.
 */
export function initializeAnalytics(measurementId: string | undefined) {
  const normalizedId = measurementId?.trim().toUpperCase();

  if (!isValidGaMeasurementId(normalizedId) || !analyticsAllowed()) {
    return false;
  }

  if (window.googleAnalyticsMeasurementId) {
    return window.googleAnalyticsMeasurementId === normalizedId;
  }

  window.googleAnalyticsMeasurementId = normalizedId;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag ??= function gtag() {
    // The Google tag expects its command queue entries to be Arguments objects.
    // eslint-disable-next-line prefer-rest-params -- gtag requires the Arguments object itself
    window.dataLayer?.push(arguments);
  };

  window.gtag("js", new Date());
  window.gtag("config", normalizedId, {
    allow_ad_personalization_signals: false,
    allow_google_signals: false,
  });

  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(normalizedId)}`;
    document.head.appendChild(script);
  }

  return true;
}

export function trackAnalyticsEvent<EventName extends keyof AnalyticsEventMap>(
  eventName: EventName,
  parameters: AnalyticsEventMap[EventName],
) {
  window.gtag?.("event", eventName, parameters);
}

const ARTICLE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Records a confirmed enquiry. Only a well-formed article slug is ever attached. */
export function trackGenerateLead(source: { articleSlug?: string } = {}) {
  const articleSlug = source.articleSlug;
  trackAnalyticsEvent("generate_lead", {
    enquiry_source: "contact_form",
    ...(articleSlug && ARTICLE_SLUG_PATTERN.test(articleSlug) && articleSlug.length <= 100
      ? { article_slug: articleSlug }
      : {}),
  });
}

export function trackContactClick(contactMethod: ContactMethod, uiLocation: ContactLocation) {
  trackAnalyticsEvent("contact_click", {
    contact_method: contactMethod,
    ui_location: uiLocation,
  });
}
