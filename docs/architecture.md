# Architecture

```
chainnes.com          app.chainnes.com
public/               app/public + app/functions
static marketing      Pages Functions + D1
```

D1 tables: users, sessions, stories, usage_events, pro_waitlist, newsletter_signups, auth_attempts. The `stories` table stores tools.

Passwords use PBKDF2-SHA256 through WebCrypto. Session tokens are stored hashed. Mutating requests check the Origin header. Auth, newsletter, AI, and alert posts are rate limited.

Weather and air quality come from Open-Meteo. Satellite imagery comes from NASA GIBS. Maps use OpenFreeMap. Summaries use Workers AI when the `AI` binding exists, otherwise a local brief. Email alerts use Resend when `RESEND_API_KEY` is set.
