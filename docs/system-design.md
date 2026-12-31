# System design

Chainnes has two public surfaces.

The marketing site on chainnes.com explains the product in a few screens: tagline, chain example, templates, pricing, and roadmap. It does not store accounts.

The app on app.chainnes.com holds accounts, tools, publishing, and export. Session cookies are scoped to `app.chainnes.com`.

A tool is a linear chain of blocks. Tools stay private until the owner publishes one. A published tool gets a share id and a public page at `/s/<id>`.

Free accounts can keep unlimited tools and may publish or export HTML once per UTC month. Pro is a waitlist. No card is collected.

Open-Meteo's free API is non-commercial. The app still calls it and documents that limit.
