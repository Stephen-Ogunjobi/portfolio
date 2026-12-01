---
slug: ai-built-app-production-readiness
title: How to Know if Your AI-Built Application Is Ready for Production
description: What separates a working AI-built demo from an application that is ready for real users, real data and real payments, and what to check before launch.
excerpt: AI tools make it possible to build a convincing product remarkably quickly. Here is how to tell whether yours is ready for real users, real data and real payments.
category: Product Engineering
status: published
publishedAt: 2026-12-01
modifiedAt: 2026-12-01
featured: true
related: payment-succeeded-application-reported-failure
---

AI coding tools have changed what a small team can build. A founder with a clear idea can now put a working product in front of people in days rather than months, and that is genuinely valuable: it means ideas get tested with real users sooner.

But "it works when I click through it" and "it is ready for production" are different claims. This guide walks through what usually separates the two, so you can decide what needs attention before you launch, and what can safely wait.

Nothing here is specific to AI-generated code. The same gaps appear in any application built quickly, by anyone. AI tools simply make it possible to reach the demo stage faster, which makes it easier to mistake the demo for the finished product.

## A working demo is not the same as a production-ready system

A demo proves that the main path works: sign up, do the core thing, see the result. Production is everything around that path.

In production, many people use the application at once. Some type unexpected input, some lose their connection halfway through an action, and a few will deliberately try things you never intended. Third-party services go down. Data accumulates for months. People start depending on the product, so mistakes now cost them time or money.

A useful way to frame readiness is to ask, for each important part of the system: *what happens when this goes wrong, and how would we know?* The rest of this guide applies that question to the areas that matter most.

## Code quality and maintainability

Code generated quickly tends to work locally but grow unevenly. Common signs include:

- The same business rule implemented in several places, slightly differently each time.
- Large files that mix interface code, data access and business logic.
- Inconsistent patterns: three different ways of fetching data, or handling errors.
- Dependencies that were added, then abandoned but never removed.
- Code that no one on the team can confidently explain.

None of these will stop a launch on their own. The problem is what they do to every future change: fixing one thing breaks another, and progress slows exactly when you need to move fast in response to users.

What to check:

- Can someone other than the original author (human or AI) explain how a request flows through the system?
- Are important rules, such as pricing, permissions and limits, defined in one place?
- Does the project pass type checking and linting without warnings being ignored?
- Are dependencies current, maintained and actually used?
- Are secrets kept out of the repository and out of client-side code?

## Authentication, authorization and data exposure

If you only review one area before launch, make it this one.

**Authentication** answers "who is this user?". **Authorization** answers "what is this user allowed to do?". Applications built quickly often handle the first well, usually through a hosted provider, and the second only partially.

The most common gap is authorization that exists only in the interface. The button to view another customer's invoice is hidden, but the API behind it will return any invoice to any signed-in user who asks for it by ID:

```ts
// Risky: any signed-in user can read any invoice if they know or guess its ID
app.get("/api/invoices/:id", requireSession, async (req, res) => {
  const invoice = await db.invoice.findUnique({ where: { id: req.params.id } });
  res.json(invoice);
});

// Safer: the query itself is limited to the signed-in user's organization
app.get("/api/invoices/:id", requireSession, async (req, res) => {
  const invoice = await db.invoice.findFirst({
    where: { id: req.params.id, organizationId: req.session.organizationId },
  });
  if (!invoice) return res.status(404).end();
  res.json(invoice);
});
```

Returning "not found" rather than "forbidden" for records that belong to someone else also avoids confirming that the record exists.

What to check:

- Every API endpoint and server action checks permissions on the server, not just in the interface.
- If you use a backend platform with database-level access rules, those rules are enabled on every table and have been tested with more than one account.
- Admin or service keys never appear in code that runs in the browser.
- API responses don't include fields the interface doesn't show, such as internal notes, other users' email addresses or password hashes.
- Login, sign-up and password reset are rate limited, and sessions expire.
- File uploads are restricted by type and size, and uploaded files aren't publicly accessible unless they are meant to be.

A simple, revealing test: create two accounts, and try to view, edit and delete the first account's data while signed in as the second.

## Data integrity and important business rules

Business rules need to be enforced somewhere they can't be bypassed. Validation in a form is helpful for users, but it's not protection: requests can be sent to your API directly.

Think about the rules that would be expensive to break. A discount code that should only be used once. Stock that should never go below zero. An appointment slot that should never be double-booked.

Many of these rules can be enforced by the database itself, which also protects you when two requests arrive at the same moment:

```sql
-- The database refuses a second booking for the same resource and time,
-- even if two requests race each other.
ALTER TABLE bookings
  ADD CONSTRAINT bookings_one_per_slot UNIQUE (resource_id, starts_at);
```

What to check:

- Important rules are enforced on the server or in the database, not only in the interface.
- Constraints such as `NOT NULL`, `UNIQUE` and foreign keys reflect how the data is supposed to behave.
- Multi-step changes, such as creating an order and reserving stock, happen in a transaction so they can't be left half-finished.
- Database schema changes are versioned migrations that can be reviewed and applied consistently, not manual edits made through a dashboard.

## Payment and external API reliability

Most applications depend on services they don't control: payment providers, email delivery, file storage, AI model APIs. Each of them will sometimes be slow, fail, or succeed later than expected.

Payments deserve particular care. A customer returning to a "payment successful" page is not proof that you were paid, and a timeout is not proof that you weren't. Payment status should be confirmed on the server, typically through the provider's verified webhooks or API, and processing must cope with the same event arriving more than once. I've written about this in more detail in [Why a Payment Can Succeed Even When Your Application Reports Failure](/articles/payment-succeeded-application-reported-failure).

For other external APIs:

- Calls have timeouts, so one slow service can't hang your whole application.
- Retries are limited and spaced out, and only used where repeating the request is safe.
- There is a sensible fallback when a non-critical service is unavailable.
- Usage-based services, especially AI model APIs, have spending limits and per-user limits, so a bug or abusive user can't run up an unexpected bill.
- API keys are stored on the server and can be rotated.

## Error handling, logging and monitoring

Two things should never happen in production: users seeing raw technical errors, and errors happening silently.

Good error handling shows the user a clear, honest message and gives them a way forward. Behind the scenes, the error is recorded with enough context to investigate: which request, which user action, which step failed.

Logs need care in both directions. Without them, problems are hard to diagnose. With too much in them, you create a new risk: logs should never contain passwords, access tokens, full payment card details or sensitive personal information.

What to check:

- Errors are captured by an error-tracking service, not only printed to a console no one reads.
- Someone is alerted when error rates spike or the site stops responding, and that person knows what to do.
- Logs are structured, searchable, and free of secrets and sensitive data.

A good question to ask: *if checkout stopped working at 2am on a Saturday, how and when would we find out?*

## Deployment, backups and recovery

A production application should be deployable in a repeatable way, by more than one person, without relying on anyone's laptop.

- Deployments run from version control through an automated pipeline.
- Development and testing use separate environments and data, not the production database.
- Configuration and secrets are managed per environment.
- A bad release can be rolled back quickly.

Backups are only half of a recovery plan. A backup that has never been restored is an assumption, not a safeguard. Restore one into a separate environment at least once, and decide how much data you could afford to lose and how long you could afford to be down. Those two answers shape how often backups need to run and how much effort recovery deserves.

## Testing important user journeys

You don't need complete test coverage before launch. You do need confidence in the journeys that matter most.

List them explicitly. For most products they include signing up, logging in, resetting a password, the core action the product exists for, paying, cancelling, and anything administrators can do. Then make sure each one is tested, ideally with automated end-to-end tests that run before every deployment.

Test the unhappy paths too: wrong passwords, expired sessions, invalid input, declined payments, slow connections. And test permissions explicitly, because a missing check rarely breaks the main journey, so it rarely gets noticed in normal use.

## When an independent technical assessment is useful

Not every application needs an outside review. A small internal tool with no sensitive data may be perfectly fine as it is.

An independent assessment tends to be worth it when:

- You are about to put real users, personal data or payments into the system.
- You are preparing for fundraising or technical due diligence.
- You are hiring your first engineer and want to understand what they are inheriting.
- Changes keep breaking unrelated features, and no one is sure why.
- The product was built quickly and has never been reviewed by someone who didn't build it.

A useful assessment should give you prioritized findings, separating what must be fixed before launch from what can be improved over time, rather than defaulting to a recommendation to rewrite everything. This is the kind of work I describe under [technical assessments](/services#technical-assessments).

## Practical pre-launch checklist

**Access and data**

- Every endpoint checks permissions on the server.
- A second test account cannot read or change the first account's data.
- No secret or admin keys are exposed to the browser.
- API responses contain only the fields the interface needs.

**Data and business rules**

- Critical rules are enforced in the database or on the server.
- Multi-step changes use transactions.
- Schema changes are versioned migrations.

**Payments and integrations**

- Payment status is confirmed on the server through verified webhooks or the provider's API.
- Webhook processing is safe to run more than once for the same event.
- External calls have timeouts, limited retries and spending limits where relevant.

**Operations**

- Errors are tracked and someone is alerted when things break.
- Logs contain no passwords, tokens or sensitive personal data.
- Deployments are automated and can be rolled back.
- A backup has been successfully restored at least once.

**Testing**

- The most important user journeys have automated tests.
- Failure cases and permissions are tested, not just the happy path.

AI tools are a real accelerator, and there is no reason to give up that speed. The goal is to keep moving quickly while adding the safeguards that let real people trust what you've built.
