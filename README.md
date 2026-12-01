# Portfolio

Built with React + TypeScript + Tailwind

## Analytics

Set `VITE_GA_MEASUREMENT_ID` in the deployment environment to the GA4 web
stream's `G-...` measurement ID. The numeric GA stream ID is not valid here.
Analytics remains disabled when the variable is absent or invalid, and the
contact form continues to work independently of Analytics.

GA4 Enhanced Measurement should have browser-history page changes enabled for
SPA navigation. The application sends the initial page view through the GA4
configuration call and does not manually duplicate route page views.
