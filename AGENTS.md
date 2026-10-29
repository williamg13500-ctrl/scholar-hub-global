# Project architecture

- Keep cinematic public homepage features in focused presentation components using the unified catalog; this preserves real directory records without touching enrollment or authorization.
- Keep the existing WolfWelcome as the sole homepage hero and media controller; this avoids duplicate intros and preserves real video/audio synchronization.
- Define visual roles in global CSS and Tailwind tokens, and expose interactive treatments through the shared Button; this keeps the public site and portal theme consistent.
- Keep generated editorial imagery explicitly illustrative, not evidence of institutional facilities or people; truthful content must remain separate from art direction.
- Keep contact validation in a shared schema and privacy information on a dedicated public route; this makes enquiry rules testable and disclosures reachable from every form.- Build public Research, Community and Lectures pages from pure helpers in `src/lib/publicDirectories.ts` over the real catalog and published lesson records; this keeps honesty rules testable and never exposes lesson bodies publicly.
