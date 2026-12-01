---
slug: web-app-to-mobile-app
title: "Turning a Web Application Into a Mobile App: What Actually Needs to Change?"
description: Responsive site, PWA, wrapper or native app? What really changes when a web application becomes a mobile app, and how to choose an approach.
excerpt: A working web application is a strong starting point for mobile, but not a finished one. Here is what actually changes, and how to choose between a PWA, a wrapper and a native app.
category: Web & Mobile Development
status: published
publishedAt: 2026-12-01
modifiedAt: 2026-12-01
related: refresh-token-rotation-concurrent-requests, ai-built-app-production-readiness
---

"We already have the web app, so the mobile app should be quick, right?"

Sometimes it is. A working web application usually means the hardest parts already exist: the data model, the business rules, the APIs, and a product people have started to use. But "available on a phone" covers several very different things, from a website that resizes well to a native app with offline support and push notifications. The right path depends on what your users need the mobile app to do.

This guide explains the options, what each one changes, and how to choose without either over-building or under-building.

## Why a working website isn't automatically a mobile-ready product

A website can work on a phone without being a good mobile product. The differences show up in places that are easy to overlook from a desktop:

- **Interaction.** Hover states don't exist, touch targets need to be larger, and forms are filled in on a small keyboard, often with one hand.
- **Context.** People use phones on the move, on unreliable connections, in short sessions, and expect to pick up where they left off.
- **Capabilities.** Notifications, the camera, location, biometrics and background behaviour are central to many mobile experiences and limited or unavailable on the web.
- **Distribution and trust.** Many users look for apps in the App Store or Google Play, and some features and expectations, such as subscriptions or sign-in methods, come with platform rules.

The first question is not "how do we convert the website?" but "what should someone be able to do on their phone, and what does it need to do well?"

## Responsive websites, PWAs, wrappers and native applications

There are four broad approaches, and they aren't mutually exclusive.

**A responsive website** adapts its layout to the screen. There is nothing to install and only one product to maintain. It is often the right first step, and every other option benefits from it.

**A progressive web app (PWA)** is a website with extra capabilities: it can be installed to the home screen, cache content for offline use, and on many platforms receive push notifications. It is still distributed through the web, not the app stores. Support varies by platform and browser, and iOS in particular has historically supported fewer PWA features than Android, so check current behaviour for the features you rely on.

**A mobile wrapper** packages your web application inside a native app shell that displays it in a web view. Tools such as Capacitor let the wrapped web code call native features (camera, push notifications, secure storage) through plugins. You get an app-store presence while reusing most of your existing frontend.

**A native or cross-platform app** is built with mobile-specific UI. Frameworks such as React Native and Flutter share one codebase across iOS and Android, while Swift and Kotlin target each platform directly. The interface is rebuilt for mobile, but much of the logic and all of the backend can be reused.

## When a mobile wrapper is a reasonable choice

Wrappers have a mixed reputation, mostly from apps that were nothing more than a website in a frame. Used deliberately, they can be a practical, cost-effective choice when:

- The web app is already responsive and works well on phones.
- The main reasons for an app are store presence, home-screen access and a few native features such as push notifications or the camera.
- The interface is mostly forms, content and lists rather than complex gestures, animation or heavy graphics.
- The team is primarily web developers and needs to keep one codebase.

The trade-offs are real, though. Web views can feel less responsive than native interfaces, especially on lower-end Android devices. Getting native details right, such as navigation gestures, keyboard behaviour and safe areas around notches, takes deliberate work. And app stores expect apps to offer more than a repackaged website: Apple's App Review Guidelines, for example, include a minimum-functionality requirement. A wrapper that adds genuine mobile value is a very different proposition from one that doesn't.

## When React Native or another mobile framework makes more sense

A mobile framework is worth the extra investment when the app needs to feel at home on the device:

- Performance and smooth interaction matter: long scrolling lists, gestures, animation, maps or media.
- The mobile experience is substantially different from the web, not a smaller version of it.
- Offline use, background tasks or deep integration with device features are central.
- Mobile is expected to become a primary product, not a companion.

React Native is a common choice for teams that already use React and TypeScript. It's important to be precise about what that reuse means. **Code reuse is not the same as functionality reuse.** Business logic, validation, API clients, data types and state management can often be shared. React web components that render HTML elements cannot run in React Native, so the user interface is largely rebuilt with mobile components. Teams that expect "the same app, recompiled" are usually surprised; teams that expect "a new interface on shared foundations" usually aren't.

None of this requires rewriting your backend. In most projects the backend is the part that carries over almost entirely.

## Reusing existing backend APIs and business logic

Your existing APIs are usually the biggest head start. A few things tend to need attention:

- **Old app versions don't disappear.** On the web, every visitor gets the latest version. On mobile, some users won't update for months. APIs need to stay backwards compatible, or be versioned, and you need a way to require an update when an old version can no longer work.
- **Payload size and round trips.** Endpoints designed for a desktop page may return far more data than a mobile screen needs, or require many requests to render one screen. Mobile networks make both noticeable.
- **Business rules belong on the server.** If important rules currently live in the web frontend, move them into the API before building a second client, or you'll maintain them twice and they'll drift apart.
- **New endpoints for mobile features.** Registering devices for push notifications, handling deep links and supporting in-app account deletion usually need backend work.

## Authentication, secure storage and session handling on mobile

Authentication is one of the areas that changes most.

- **Sessions often move from cookies to tokens.** Cookie-based sessions designed for a browser may not translate cleanly to a native app, which commonly uses access and refresh tokens instead.
- **Use the platform's secure storage.** Tokens and other secrets belong in the iOS Keychain or Android Keystore, typically through a library, rather than in plain local storage.
- **Sign in through the system browser for OAuth providers.** Sign-in flows with external identity providers should use the system browser or authentication session with PKCE, not a web view your app controls.
- **Expect refresh races.** Mobile apps resume from the background with expired tokens and often fire several requests at once. If you use refresh-token rotation, coordinate refreshes; [Why Refresh-Token Rotation Breaks Under Concurrent Requests](/articles/refresh-token-rotation-concurrent-requests) explains the problem and a fix.
- **Platform sign-in rules.** If you offer third-party or social sign-in on iOS, Apple's guidelines include requirements about offering an equivalent privacy-focused sign-in option. Both Apple and Google also expect apps that allow account creation to let users delete their account. Check the current wording of each store's policies before you design these flows.
- **Biometrics are a convenience, not a replacement.** Face ID or a fingerprint can unlock a stored session, but the session itself still needs proper expiry and revocation.

## Push notifications, camera access, permissions and other native capabilities

Native capabilities are often the reason to build an app at all, and each comes with its own setup and rules:

- **Push notifications** go through Apple Push Notification service and Firebase Cloud Messaging. They need device registration, backend support for sending and targeting, and user permission: on iOS, and on recent Android versions, notifications require the user to opt in.
- **Camera, photos, location, contacts and microphone** all require permission. On iOS, the app must explain why it needs each one in a usage description shown to the user.
- **Ask in context.** Request a permission when the user tries to do something that needs it, explain why, and handle refusal gracefully. Apps that ask for everything at launch get fewer permissions granted.
- **Deep links** (Universal Links on iOS, App Links on Android) let links in emails and messages open the right screen in the app, and need configuration on both your website and the app.

## Offline behaviour, network reliability and performance

Mobile apps are judged by how they behave on a weak connection, not a strong one.

- Decide what should work offline: reading recent content, drafting, queueing actions to send later. Offline support is a product decision with real engineering cost, so choose the parts that matter.
- Queued actions need conflict handling. If two devices change the same record while offline, something has to decide which change wins.
- Show cached data immediately and refresh it in the background, rather than showing a spinner on every screen.
- Handle timeouts and retries deliberately, and make sure retried actions can't apply twice. The same principles apply to payments, as described in [Why a Payment Can Succeed Even When Your Application Reports Failure](/articles/payment-succeeded-application-reported-failure).
- Watch startup time, image sizes and memory use, particularly on lower-end Android devices, which many of your users may have.

## App Store and Google Play requirements

Publishing adds steps a website never needed:

- **Developer accounts.** Apple's Developer Program has an annual fee, and Google Play has a one-time registration fee. Organisations may need to verify their business details.
- **Review.** Every release to the App Store is reviewed, and Google Play also reviews apps. Review times vary, and approval is never guaranteed: plan for the possibility of rejection and resubmission, especially for a first release.
- **Testing requirements.** Newer personal developer accounts on Google Play must run a closed test with a minimum number of testers before releasing to production, so build that time into the schedule.
- **Privacy disclosures.** Both stores require a privacy policy and a description of the data your app collects: Apple's privacy details and Google Play's Data safety section. These must match what the app and any third-party SDKs actually do.
- **Payments for digital content.** Selling digital goods or subscriptions inside an app is subject to each store's billing rules, which differ for physical goods and services and have been changing by region. Check the current rules for your markets before designing pricing and checkout.
- **Ongoing platform requirements.** Both stores periodically raise minimum requirements, such as the Android API level an app must target or the SDK version used to build for iOS. Apps that aren't updated can eventually be blocked from receiving updates or hidden from new users.

## Testing, release management and ongoing maintenance

A mobile app is a second product to maintain, not a one-off export.

- **Test on real devices**, including older and lower-end ones, both platforms, different screen sizes and poor network conditions. Simulators are useful but don't catch everything.
- **Use the stores' testing channels**, such as TestFlight on iOS and internal or closed testing on Google Play, to get builds to testers before release.
- **Roll out gradually** where possible, and monitor crash reports and errors after every release.
- **Plan how updates reach users.** Native changes require a store release. Some frameworks support over-the-air updates for the JavaScript layer within store policies, which helps with quick fixes but doesn't replace store releases.
- **Budget for upkeep.** Operating system updates arrive every year, dependencies age, and store requirements change. Even a stable app needs regular maintenance.

## Choosing an approach based on requirements, budget and long-term maintenance

There is no universally correct answer. A rough guide:

| If you mainly need… | Consider |
| --- | --- |
| Mobile users to use the product comfortably | A responsive website |
| Home-screen access and some offline use, without the stores | A PWA (check platform support for the features you need) |
| Store presence and a few native features, reusing your web app | A wrapper such as Capacitor |
| A polished, high-performance mobile experience | React Native, Flutter or native development |

Many products move through these stages: a responsive site first, then a wrapper or PWA to learn how people use the product on mobile, then a dedicated mobile app once its value is proven. Each step builds on the one before, and none of them requires throwing away a solid backend.

### Decision checklist

- What should users be able to do on mobile, and how is it different from the web?
- Which native capabilities are essential: notifications, camera, location, offline use, background tasks?
- How important are performance and a native feel for your users and use case?
- Is the web app already fully responsive and usable on small screens?
- Are business rules enforced in the API, so a second client can rely on them?
- Can your APIs support older app versions that users haven't updated?
- How will authentication, token storage and sign-out work on mobile?
- Do you sell digital goods or subscriptions that store billing rules may affect?
- Who will handle store submissions, reviews and privacy disclosures?
- What skills does your team have, and who will maintain the app in a year's time?
- What budget is available for maintenance after launch, not just for the first release?

A web application gives you most of what a mobile app needs underneath. The work is in deciding what the mobile experience should be and choosing the approach that delivers it at a cost you can sustain. If you're weighing these options for your own product, this is part of the [web and mobile development](/services#web-mobile-development) work I do.
