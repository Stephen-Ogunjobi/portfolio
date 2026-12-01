---
slug: refresh-token-rotation-concurrent-requests
title: Why Refresh-Token Rotation Breaks Under Concurrent Requests
description: Refresh-token rotation can log users out when several requests refresh at once. Why it happens, and how to coordinate token refreshes safely.
excerpt: Rotating refresh tokens improves security, but it can quietly log users out when several requests try to refresh at the same moment. Here is why it happens, and how to fix it.
category: Authentication & System Design
status: published
publishedAt: 2026-12-01
modifiedAt: 2026-12-01
related: ai-built-app-production-readiness, web-app-to-mobile-app
---

A user opens your application after lunch. The dashboard loads three panels at once, and instead of their data they land on the login screen. Nothing is wrong with their password and nothing was hacked. Their session ended because three requests tried to refresh the same token at the same time.

This is one of the most common problems teams run into after enabling refresh-token rotation, and it's easy to miss in testing because it only appears when requests overlap. This article explains why it happens and how to coordinate token refreshes so it doesn't.

> The code in this article is a simplified, hypothetical example written to illustrate the problem. It isn't taken from any particular product, and identity providers differ in the details, so check your provider's documentation for its exact behaviour.

## How access tokens and refresh tokens work

Most token-based authentication uses two credentials:

- An **access token** is sent with every API request. It is short-lived, often minutes rather than hours, so a leaked access token is only useful briefly.
- A **refresh token** is used only to obtain new access tokens. It lives longer, sometimes days or weeks, and is sent only to the authentication endpoint.

When an access token expires, the API responds with `401 Unauthorized`. The client then sends its refresh token to a refresh endpoint, receives a new access token, and retries the original request. To the user, nothing happened.

## What changes when refresh-token rotation is enabled

A long-lived refresh token is valuable to an attacker. **Rotation** limits that risk: every time a refresh token is used, the server issues a new one and invalidates the old one. Each refresh token works once.

Rotation is usually paired with **reuse detection**. If the server sees a refresh token that has already been used, it can't tell whether the legitimate client or an attacker is presenting it. The cautious response, recommended by current OAuth security guidance and implemented by many identity providers, is to revoke the entire chain of tokens descending from the original sign-in. Everyone holding a token from that session, legitimate or not, has to sign in again.

That's a sensible security design. It also means the server will treat an innocent race condition in your client exactly like token theft.

## The concurrent-request problem

Consider a dashboard that loads three things when it opens. The access token expired while the user was away. Here is a simplified client in which every request handles its own expiry:

```ts
let accessToken = loadAccessToken();

async function apiFetch(path: string): Promise<Response> {
  let res = await fetch(path, { headers: { Authorization: `Bearer ${accessToken}` } });

  if (res.status === 401) {
    await refreshTokens(); // each 401 starts its own refresh
    res = await fetch(path, { headers: { Authorization: `Bearer ${accessToken}` } });
  }
  return res;
}

async function refreshTokens() {
  // The refresh token travels in an HttpOnly cookie, so the browser attaches it automatically
  const res = await fetch("/auth/refresh", { method: "POST", credentials: "include" });
  if (!res.ok) {
    signOut();
    throw new Error("Session expired");
  }
  accessToken = (await res.json()).accessToken;
}

// The dashboard loads three panels in parallel
await Promise.all([apiFetch("/api/profile"), apiFetch("/api/projects"), apiFetch("/api/notifications")]);
```

Each function is reasonable on its own. Together, they fail.

## How simultaneous refresh attempts can invalidate a session

All three requests are sent with the expired access token, and all three receive `401` at roughly the same moment. Each one calls `refreshTokens()`, so three refresh requests leave the browser, and all three carry the **same** refresh token, because the browser attaches the cookie as each request is sent.

1. The first refresh request arrives. The server accepts the token, marks it as used, and returns a new access token and a new refresh token.
2. The second request arrives carrying the token that was just used. To the server, this is reuse.
3. Depending on the provider, the second request is simply rejected, or the server revokes the whole token family, invalidating the brand-new token from step 1 as well.
4. The client's error handling sees a failed refresh and signs the user out.

The exact outcome depends on timing and on the server's policy, which is why the bug is intermittent. On a fast connection the refreshes may happen to line up harmlessly; on a slower mobile connection, or when several components load at once, they collide.

There is a second, subtler variant. Even without reuse detection, refresh responses can arrive in a different order from the requests. If a slower response overwrites newer tokens in storage, the client ends up holding a token the server has already retired, and the next refresh fails.

## Why naive retry logic can make the problem worse

A natural reaction is to add retries: if the refresh fails, try again. With rotation, that usually makes things worse:

- Retrying a refresh with the same, now-used refresh token is exactly the pattern reuse detection is designed to catch. It can turn a single rejected request into a revoked session.
- Retrying the original request after a failed refresh produces another `401`, which triggers another refresh, and the client can loop until something else gives up.
- Retries spread out in time increase the window in which requests overlap, so more of them collide.

Retries are the right tool for a flaky network. They don't fix a coordination problem, and with rotated tokens they can amplify it.

## Coordinating refresh requests using a single-flight promise

The fix is to make sure only one refresh happens at a time, and that every request needing a new token waits for that one refresh instead of starting its own. A common way to do this in JavaScript is a **single-flight promise**: the first caller starts the refresh and stores the promise; everyone else awaits the same promise.

```ts
class SessionExpiredError extends Error {}

let accessToken: string | null = loadAccessToken();
let refreshInFlight: Promise<string> | null = null;

/** Starts a refresh, or joins the one already running. */
function refreshAccessToken(): Promise<string> {
  if (!refreshInFlight) {
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

async function performRefresh(): Promise<string> {
  const res = await fetch("/auth/refresh", { method: "POST", credentials: "include" });

  if (res.status === 401 || res.status === 403) {
    // The server rejected the refresh token: the session is genuinely over
    throw new SessionExpiredError();
  }
  if (!res.ok) {
    // A temporary problem (e.g. 503): don't treat it as a sign-out
    throw new Error(`Refresh unavailable (${res.status})`);
  }

  const { accessToken: next } = await res.json();
  accessToken = next;
  return next;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const tokenUsed = accessToken;
  const res = await fetch(path, withAuth(init, tokenUsed));
  if (res.status !== 401) return res;

  // If another request already refreshed while this one was in flight, just use the new token
  const token = accessToken !== tokenUsed ? accessToken : await refreshAccessToken();

  // Retry once. A second 401 is returned to the caller rather than refreshing again.
  return fetch(path, withAuth(init, token));
}

function withAuth(init: RequestInit, token: string | null): RequestInit {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return { ...init, headers };
}
```

Now the dashboard's three `401` responses produce one refresh request. All three requests wait for it and retry once with the new access token. The `tokenUsed` check covers requests that receive their `401` after the refresh has already finished.

Two details are easy to overlook:

- **Only retry requests that can safely be sent twice.** A `GET` is fine. A request with a streamed body can't be replayed, and a non-idempotent `POST` should only be retried if the server is designed to handle duplicates. Rejecting a request with `401` before doing any work is normally safe, but make sure that's true for your API.
- **Refreshing proactively reduces collisions but doesn't remove them.** Refreshing shortly before expiry, based on the token's expiry time, means fewer requests hit a `401` in the first place. Clocks drift and tabs sleep, though, so keep the `401` path as the safety net.

## Handling errors, logout and failed refresh attempts

A failed refresh needs to be handled once, deliberately, rather than by every request that happened to be waiting.

- **Distinguish a rejected session from an unavailable server.** A `401` or `403` from the refresh endpoint means the session is over. A network error or a `5xx` means you don't know yet. Signing users out on every network blip is frustrating, especially on mobile connections.
- **Sign out once.** When the refresh promise rejects with a session error, every waiting request receives the same rejection. Make the sign-out handler idempotent, so the user sees one "Your session has expired" message and one redirect, not three.
- **Clear everything on sign-out.** Discard the in-memory access token, ask the server to revoke the refresh token and clear its cookie, cancel pending requests where practical, and reset any cached user data so the next user of the device doesn't see it.
- **Keep tokens out of places they don't belong.** Never put access or refresh tokens in URLs or query strings, where they end up in server logs, browser history and `Referer` headers. Never log them, and never include them in analytics events or error reports. Configure error-tracking tools to scrub `Authorization` headers and cookie values.

## Multi-tab and distributed-session considerations

A single-flight promise has an important limitation: it only coordinates requests **within one JavaScript context**. Each browser tab, and each worker, has its own copy of `refreshInFlight`.

If the refresh token is shared between tabs, for example in an `HttpOnly` cookie or in `localStorage`, two tabs can still race each other exactly as the three requests did above. Options include:

- **The Web Locks API.** `navigator.locks.request("token-refresh", ...)` lets tabs from the same origin take turns. Inside the lock, a tab checks whether another tab has already refreshed before refreshing itself. It's supported in current major browsers, but check the browsers you need to support.
- **`BroadcastChannel`.** Tabs can announce a successful refresh or a sign-out, so the others update or sign out without making their own requests.
- **A short reuse window on the server.** Some identity providers can accept a just-rotated refresh token for a few seconds and return the same new tokens. That makes legitimate races harmless at the cost of a small window that an attacker could also use, so treat it as a trade-off, not a free fix.

The problem also exists on the server side. If your application uses a backend-for-frontend, where a server holds the tokens and the browser holds only a session cookie, concurrent browser requests can still trigger concurrent refreshes across several server instances. The coordination then has to happen there: an atomic update in the session store (for example, only replacing the refresh token if it still matches the one you read), a short-lived lock, or the provider's reuse window. A process-level promise doesn't help when requests land on different servers.

### Where to store tokens

There isn't a single storage choice that is secure in every situation. Each option moves the risk somewhere else:

| Option | Strengths | Trade-offs |
| --- | --- | --- |
| In memory only | Not persisted; harder to extract after the fact | Lost on reload, so a refresh is needed on every page load; scripts running in the page can still make authenticated calls |
| `localStorage` / `sessionStorage` | Simple; survives reloads | Readable by any script on the page, so a cross-site scripting flaw can steal tokens |
| `HttpOnly`, `Secure`, `SameSite` cookie | Not readable by JavaScript | Needs cross-site request forgery protections, careful cookie scoping and correct cross-origin settings |
| Backend-for-frontend | Tokens never reach the browser | More infrastructure; the server must handle refresh concurrency |
| Mobile secure storage (Keychain / Keystore) | Encrypted, platform-protected storage | Platform-specific; still needs care with backups, devices and sign-out |

A common pattern for browser applications is a short-lived access token kept in memory with the refresh token in a tightly scoped `HttpOnly` cookie, but the right choice depends on your architecture and threat model. Whatever you choose, preventing cross-site scripting matters more than where the token sits: script running in your page can act as the user regardless.

## Testing concurrency and session-expiration scenarios

Concurrency bugs don't show up when you click through an application one action at a time. They need deliberate tests:

- **Parallel expiry.** With an expired access token, fire several requests at once and assert that exactly one refresh request is made and every request succeeds.
- **Late 401s.** Have one request receive its `401` after the refresh has already completed, and check that it reuses the new token rather than refreshing again.
- **Rejected refresh.** Make the refresh endpoint return `401`: every waiting request should fail, and sign-out should happen exactly once.
- **Temporary failure.** Make the refresh endpoint return `503` or time out: the user should stay signed in, and a later request should be able to recover.
- **No loops.** If the retried request still returns `401`, the client should stop rather than refresh again.
- **Multiple tabs.** Open two tabs with an expired token and trigger requests in both, using browser automation tools that support several pages in one session.
- **Server behaviour.** Confirm how your provider handles reuse: whether it revokes the token family, and whether a reuse window is configured.

Unit tests with a mocked `fetch` and controllable promises cover most of the client logic quickly. Multi-tab and provider behaviour are best checked in an end-to-end environment that uses short token lifetimes, so expiry happens in seconds rather than minutes.

## Practical implementation checklist

- Access tokens are short-lived; refresh tokens rotate on every use.
- Only one refresh runs at a time per tab, and concurrent requests share it.
- Requests that receive a `401` after a refresh reuse the new token instead of refreshing again.
- Each request is retried at most once after a refresh, and only if it is safe to resend.
- A rejected refresh signs the user out exactly once; a network or server error does not.
- Multi-tab coordination is handled with Web Locks, `BroadcastChannel`, a server-side reuse window, or a combination.
- Backend-for-frontend implementations coordinate refreshes across server instances.
- Token storage is chosen deliberately for your threat model, and cross-site scripting defences are in place.
- Tokens never appear in URLs, logs, analytics events or error reports.
- Concurrency, expiry and multi-tab scenarios have automated tests.

Refresh-token rotation is worth having. It just changes an assumption many clients quietly rely on: that refreshing twice is harmless. Coordinating refreshes restores that safety without giving up the protection rotation provides. If you're assessing authentication or session handling in an existing application, the same questions appear in the access section of [How to Know if Your AI-Built Application Is Ready for Production](/articles/ai-built-app-production-readiness).
