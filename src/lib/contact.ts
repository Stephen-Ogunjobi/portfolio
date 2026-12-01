import { trackGenerateLead } from "./analytics";

export const CONTACT_FORM_URL = "https://getform.io/f/anlxkzea";

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

/** Sends the enquiry and records one lead only after the provider confirms it. */
export async function submitContactForm(
  formData: FormData,
  fetcher: Fetcher = fetch,
  source: { articleSlug?: string } = {},
) {
  const response = await fetcher(CONTACT_FORM_URL, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to send message");
  }

  trackGenerateLead(source);
}
