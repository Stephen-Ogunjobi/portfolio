import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Copy, Loader2 } from "lucide-react";
import Reveal from "../components/Reveal";
import SectionLabel from "../components/SectionLabel";
import { socials } from "../lib/site";
import { buttonPrimary } from "../lib/styles";
import { trackContactClick } from "../lib/analytics";
import { CONTACT_FORM_URL, submitContactForm } from "../lib/contact";

const email = socials.email.url.replace("mailto:", "");

const field =
  "mt-2 block w-full rounded-lg border border-line-strong bg-black/40 px-3.5 text-[15px] text-fg placeholder:text-subtle outline-none transition-[border-color,box-shadow] duration-200 hover:border-white/20 focus:border-accent/60 focus:ring-2 focus:ring-accent/15";

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    trackContactClick("email", "contact_copy_button");
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = socials.email.url;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Email copied" : "Copy email address"}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

const links = [
  { ...socials.email, value: email },
  { ...socials.github, value: socials.github.url.replace("https://", "") },
  { ...socials.tiktok, value: "@" + socials.tiktok.url.split("@")[1] },
];

export default function ContactMe() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInFlight = useRef(false);
  // Set when the visitor followed a contact link from an article (router state, not the URL)
  const location = useLocation();
  const fromArticle = (location.state as { articleSlug?: unknown } | null)?.articleSlug;
  const articleSlug = typeof fromArticle === "string" ? fromArticle : undefined;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submissionInFlight.current) return;

    submissionInFlight.current = true;
    setIsSubmitting(true);
    try {
      await submitContactForm(new FormData(e.currentTarget), fetch, { articleSlug });
      setFormData({ name: "", email: "", message: "" });
      toast.success("Message sent successfully!");
    } catch {
      toast.error("Failed to send message. Please try again.");
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32">
      <div className="beam pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-70" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionLabel>Contact</SectionLabel>
        </Reveal>

        <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          {/* Heading + direct links */}
          <div>
            <Reveal delay={100}>
              <h3 className="pb-2 font-display text-[3.25rem] leading-[0.95] tracking-[-0.015em] text-gradient sm:text-[4.25rem] lg:text-[4.75rem]">
                Get in Touch
              </h3>
            </Reveal>
            <Reveal delay={150}>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
                You bring the vision, I bring the skills.
              </p>
            </Reveal>

            <Reveal delay={200}>
              <ul className="mt-10 border-t border-line">
                {links.map((l) => {
                  const Icon = l.icon;
                  const isEmail = l.name === socials.email.name;
                  return (
                    <li key={l.name} className="flex items-center gap-3 border-b border-line py-4">
                      <Icon className="h-4 w-4 shrink-0 text-subtle" />
                      <a
                        href={l.url}
                        onClick={() => trackContactClick(l.analyticsMethod, "contact_list")}
                        target={isEmail ? undefined : "_blank"}
                        rel={isEmail ? undefined : "noopener noreferrer"}
                        className="group flex min-w-0 flex-1 items-center justify-between gap-3"
                      >
                        <span className="min-w-0">
                          <span className="block font-mono text-[11px] uppercase tracking-[0.15em] text-subtle">
                            {l.name}
                          </span>
                          <span className="mt-0.5 block truncate text-[15px] text-fg transition-colors group-hover:text-white">
                            {l.value}
                          </span>
                        </span>
                        {!isEmail && (
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-subtle transition-colors group-hover:text-white" />
                        )}
                      </a>
                      {isEmail && <CopyEmail />}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>

          {/* Form */}
          <Reveal delay={200}>
            <form
              onSubmit={handleSubmit}
              action={CONTACT_FORM_URL}
              method="POST"
              className="rounded-2xl border border-line bg-surface p-6 shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] sm:p-8"
            >
              <div className="grid gap-5">
                <div>
                  <label htmlFor="name" className="text-sm font-medium text-fg/80">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`${field} h-11`}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="text-sm font-medium text-fg/80">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`${field} h-11`}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="message" className="text-sm font-medium text-fg/80">
                    Message
                  </label>
                  <textarea
                    name="message"
                    id="message"
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    className={`${field} resize-y py-3 leading-relaxed`}
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} className={`${buttonPrimary} mt-7 h-11 w-full`}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
