---
slug: payment-succeeded-application-reported-failure
title: Why a Payment Can Succeed Even When Your Application Reports Failure
description: Timeouts, webhooks and retries can leave payment and application state out of sync. How to design payment flows that recover safely.
excerpt: A customer is charged, but your application says the payment failed. Here is why that happens, and the patterns that keep payment state correct when networks misbehave.
category: Backend Systems
status: published
publishedAt: 2026-12-01
modifiedAt: 2026-12-01
related: ai-built-app-production-readiness
---

A customer clicks "Pay". A few seconds later your application shows an error. They try again, and this time it works. A day later they email you: they've been charged twice.

Nothing about this requires a bug in the usual sense. It's what happens when two systems, yours and the payment provider's, each keep their own record of a payment and communicate over a network that sometimes loses, delays or repeats messages.

This article explains why payment status and application status drift apart, and the patterns that bring them back together reliably.

> The flow, code and scenarios below are a simplified, hypothetical example written for this article. They don't describe any particular company's system. Payment providers differ in the details, so always check your provider's documentation for the exact guarantees it offers.

## Why payment status and application status can disagree

Take a hypothetical online course store with a straightforward checkout:

1. The customer clicks "Pay".
2. Your server creates an order and asks the payment provider to charge the customer.
3. The provider charges the card and replies to your server.
4. Your server marks the order as paid and grants access to the course.
5. Separately, the provider sends a webhook to your server confirming the payment.

The provider's record says whether money moved. Your record is your application's *belief* about what the provider's record says. Most of the time they agree. They disagree when something goes wrong between steps:

- The provider charges the card, but its reply never reaches your server.
- The reply arrives, but your server crashes or the database update fails before step 4 completes.
- The webhook is delayed, delivered twice, or arrives before your own request has finished.

In each case, money has moved but your application doesn't know it, or knows it twice.

## Network timeouts and unknown outcomes

The most important idea in payment handling is this: **a timeout is not a failure. It is an unknown outcome.**

When a request to the provider times out, any of these may be true:

- The request never reached the provider.
- The provider received it and is still processing it.
- The provider completed the charge, and only the response was lost.

If your application treats a timeout as a failure and tells the customer "payment failed, please try again", it invites exactly the double charge described above.

Instead, record the uncertainty explicitly and resolve it before telling the customer anything definitive:

```ts
type PaymentStatus = "created" | "submitted" | "succeeded" | "failed" | "unknown";

async function submitPayment(payment: Payment) {
  await setStatus(payment.id, "created", "submitted");

  try {
    const result = await provider.createCharge(
      { amount: payment.amount, currency: payment.currency, reference: payment.id },
      { idempotencyKey: payment.id, timeoutMs: 10_000 },
    );
    await recordProviderResult(payment.id, result); // succeeded or failed
    return { state: result.status };
  } catch (error) {
    if (isTimeoutOrNetworkError(error)) {
      // The charge may or may not have happened. Don't guess.
      await setStatus(payment.id, "submitted", "unknown");
      return { state: "confirming" };
    }
    throw error; // a definitive response, such as a decline, is handled by the caller
  }
}
```

The customer sees "We're confirming your payment" rather than an error, and the uncertain payment is resolved by the mechanisms described below.

## Provider references and transaction identities

To resolve an unknown outcome, you need to be able to ask the provider about a specific payment. That depends on getting identities right from the start:

- **Create your own payment record before calling the provider.** Its ID is your stable reference for that payment, however many network attempts it takes.
- **Send that reference to the provider** with the charge, using whatever field the provider offers, such as a reference or metadata.
- **Store the provider's transaction ID** as soon as you receive it, with a unique constraint so the same provider transaction can never be attached to two records.

With both identities stored, you can look up a payment from either direction: from a webhook (which carries the provider's ID and usually your reference) or from your own record (when you need to check on an unknown outcome).

Avoid matching payments by amount, email address or time window. Two customers can pay the same amount at the same moment.

## Webhook verification

Webhooks are how the provider tells you the final outcome of a payment, including payments whose responses you never received. But your webhook endpoint is a public URL: anyone can send a request to it. Before acting on a webhook, confirm it genuinely came from the provider.

Most providers sign each webhook using a secret shared with you. Verification means computing the signature yourself over the **raw request body**, exactly as received, and comparing it with the one in the request using a constant-time comparison:

```ts
import { createHmac, timingSafeEqual } from "node:crypto";

export function hasValidSignature(rawBody: Buffer, signatureHex: string, secret: string) {
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const received = Buffer.from(signatureHex, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}
```

A few details matter:

- Verify against the raw bytes. Parsing the JSON and serializing it again can change whitespace or key order and break the signature.
- If the provider includes a timestamp in the signature, reject events outside a short tolerance window to limit replay of old requests.
- The exact scheme (header name, algorithm, what is signed) varies between providers. Follow their documentation, and prefer their official library's verification helper when one exists.
- For high-value actions, some teams also fetch the payment's current status from the provider's API before acting, rather than relying on the event body alone.

Respond to the webhook quickly with a success status once it is verified and safely recorded, and do slower work afterwards. Providers typically treat slow or failed responses as a reason to send the event again.

## Duplicate events and idempotent processing

Webhook delivery is generally **at least once**: the provider will retry until it gets a successful response, so the same event can arrive more than once. Events can also arrive out of order. Neither is a provider bug; it's a deliberate trade-off that avoids losing events.

Your processing therefore needs to be **idempotent**: handling the same event twice must have the same effect as handling it once. A reliable way to achieve that is to record each processed event ID under a unique constraint, in the same database transaction as the changes the event causes:

```ts
await db.transaction(async (tx) => {
  // processed_events.provider_event_id has a UNIQUE constraint
  const inserted = await tx.query(
    `INSERT INTO processed_events (provider_event_id)
     VALUES ($1)
     ON CONFLICT (provider_event_id) DO NOTHING
     RETURNING provider_event_id`,
    [event.id],
  );
  if (inserted.rowCount === 0) return; // already handled: do nothing

  await applyPaymentEvent(tx, event); // update payment status, grant access, etc.
});
```

Because the event record and its effects are committed together, either both happen or neither does. A redelivered event finds its ID already present and is ignored.

This guarantee has limits, and it's worth being honest about them. It covers changes inside your database. Side effects outside the transaction, such as sending a receipt email or calling another service, can still happen twice if your process crashes after performing them but before committing. Make those side effects idempotent as well (for example, by recording that the email was sent and checking first), or queue them from within the transaction so they are processed separately and only once the change has committed.

Effects that grant something should also be idempotent by design: "ensure this customer is enrolled" rather than "add an enrollment".

## Safe retry strategies

Retries are useful, but only when repeating a request can't cause harm.

- **Use idempotency keys for requests that create charges.** Many providers accept an idempotency key: if they receive a second request with the same key, they return the original result instead of charging again. Derive the key from your payment record's ID so every retry for the same payment uses the same key. A new random key on each attempt defeats the purpose.
- **Check how long keys are honoured.** Providers usually remember idempotency keys for a limited period. Retries should happen well within it, and long-running recovery should rely on reconciliation instead.
- **Retry only uncertain or temporary failures.** Timeouts, network errors and temporary server errors are candidates. A declined card is a definitive answer; retrying it is pointless at best.
- **Back off, with some randomness.** Wait progressively longer between attempts, and add jitter so many clients don't retry in lockstep.
- **Cap the attempts.** After a few tries, leave the payment in its uncertain state and let reconciliation finish the job.

```ts
async function withRetry<T>(operation: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= attempts || !isRetryable(error)) throw error;
      const delayMs = 2 ** attempt * 250 + Math.random() * 250;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
```

Even with all of this, no external API can promise that an operation happens *exactly once* across a network. What you can build is a system where repeated attempts are harmless and every uncertain outcome is eventually resolved.

## Reconciliation and state transitions

Two practices turn these individual safeguards into a dependable system.

**Model payment status as a state machine.** Define which transitions are allowed and reject everything else, so a late or duplicate event can't move a payment backwards:

| Current state | Allowed next states |
| --- | --- |
| created | submitted, failed |
| submitted | succeeded, failed, unknown |
| unknown | succeeded, failed |
| succeeded | none (refunds are recorded separately) |
| failed | none |

Enforce transitions in the database update itself, so two concurrent processes can't both apply conflicting changes:

```sql
UPDATE payments
SET status = 'succeeded', updated_at = now()
WHERE id = $1
  AND status IN ('submitted', 'unknown');
-- If no row was updated, the payment was already in a final state.
```

If the provider's verified status ever contradicts a final state in your system, for example a payment you recorded as failed shows as succeeded, treat it as something for a person to review rather than silently overwriting it. The provider's record shows whether money moved, but the mismatch usually points to a gap worth understanding.

**Reconcile regularly.** Webhooks and retries resolve most uncertainty, but not all of it. A scheduled job should:

- Find payments that have stayed `submitted` or `unknown` for longer than expected.
- Ask the provider for their status using your stored reference or the provider's ID.
- Apply the result through the same state machine.
- Periodically compare your records with the provider's transaction reports, and alert someone when they disagree.

Reconciliation is the safety net that makes every other part of the design forgiving: if a message is lost, the system still converges on the truth.

## Testing important failure scenarios

Most payment code is only ever tested on the happy path, because the failure paths are hard to trigger by hand. They are worth simulating deliberately, using your provider's test mode and test cards:

- The provider charges successfully, but the response to your server times out.
- The database update fails after a successful charge.
- The same webhook is delivered twice, and two copies arrive at the same time.
- Webhooks arrive in a different order from the events they describe.
- A webhook arrives with an invalid or missing signature.
- A retry is sent with the same idempotency key.
- The customer double-clicks "Pay", or refreshes during checkout.
- Reconciliation resolves a payment left in the `unknown` state.

The state machine and the idempotent event handler can be covered with fast unit tests. The end-to-end scenarios are best exercised in a staging environment using the provider's sandbox and webhook tooling.

## Practical implementation checklist

- Create your own payment record, with a stable ID, before calling the provider.
- Send your reference to the provider and store the provider's transaction ID with a unique constraint.
- Treat timeouts and network errors as unknown outcomes, never as failures.
- Use idempotency keys derived from your payment ID for requests that create charges.
- Verify webhook signatures against the raw request body, using constant-time comparison.
- Record processed event IDs under a unique constraint, in the same transaction as their effects.
- Make side effects such as emails and access grants idempotent too.
- Enforce allowed status transitions in the database update.
- Retry only temporary failures, with backoff, jitter and a cap.
- Run reconciliation for payments stuck in uncertain states, and compare against provider reports.
- Test the failure scenarios above, not just successful payments.

Networks will always occasionally lose, delay or repeat messages. Reliable payment systems don't try to prevent that; they make sure every uncertain outcome has a path back to a known one. If you're working on payment flows or other critical integrations, this is the kind of work I help with under [backend systems and integrations](/services#backend-systems).
