# Project architecture

- Keep versioned proposed curricula and instructor answer keys outside the served bundle, generating a separate public review edition without live quiz keys; this prevents proposal presentation from changing official teaching or exposing assessments.
- Keep draft academic-policy evaluation and executable instructor reference labs offline and outside application imports; this prevents review standards from silently changing official progression or exposing summative solutions.
- Use explicit course-to-existing-department ownership for legacy catalog gaps, not title/prefix equivalence; this preserves course identities while making discipline responsibility reviewable.

- Resolve public study CTAs from unique published course metadata with modules and published lessons, never static syllabus flags; this prevents unavailable or mismatched enrollment links.
- Render authored lesson math locally through remark-math and untrusted KaTeX with MathML, preserving code spans/fences; this supports accessible formulas without executing HTML or contacting a service.

- Keep cinematic public homepage features in focused presentation components using the unified catalog; this preserves real directory records without touching enrollment or authorization.
- Keep the existing WolfWelcome as the sole homepage hero and media controller; this avoids duplicate intros and preserves real video/audio synchronization.
- Define visual roles in global CSS and Tailwind tokens, and expose interactive treatments through the shared Button; this keeps the public site and portal theme consistent.
- Keep generated editorial imagery explicitly illustrative, not evidence of institutional facilities or people; truthful content must remain separate from art direction.
- Keep contact validation in a shared schema and privacy information on a dedicated public route; this makes enquiry rules testable and disclosures reachable from every form.- Build public Research, Community and Lectures pages from pure helpers in `src/lib/publicDirectories.ts` over the real catalog and published lesson records; this keeps honesty rules testable and never exposes lesson bodies publicly.
- Faculty and standalone lectures are editable database records (published-only public reads, admin-only writes via has_role); public directories merge them with the verified static reference list so honest labels and sources stay enforced.
- Discipline imagery uses the local text-free `TopicArt` SVG set chosen by `topicFor`; it follows theme tokens and keeps pages light without remote photos.
- The agent (MCP) server lives in src/lib/mcp with read-only, OAuth-protected tools that query as the signed-in user so existing data rules apply; the consent screen is at /.lovable/oauth/consent and sign-in honours a validated ?next= return path.
- Students learn inside the platform: lesson/curriculum Markdown renders only internal routes as links, external videos are never embedded, and source URLs stay in staff editions (`src/lib/learningLinks.ts` + tests); this enforces the owner's in-platform learning policy.
- Teaching diagrams are authored SVG components in the lesson visual registry and reused on school pages via `src/lib/schoolFigures.ts`; one source keeps lessons and pages accurate together.
