# System design

Chainnes Studio has two public surfaces.

The marketing site on chainnes.com explains the product in a few screens: a live map, layer previews, templates, and pricing. It does not store accounts.

The app on app.chainnes.com holds accounts, stories, publishing, and export. Session cookies are scoped to `app.chainnes.com`.

Stories are private until the owner publishes one. A published story gets a share id and a public page at `/s/<id>`.

Free accounts can keep unlimited stories and may publish or export HTML once per UTC month. Pro is a waitlist. No card is collected.
