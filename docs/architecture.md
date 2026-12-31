# Architecture

```
chainnes.com          app.chainnes.com
public/               app/public + app/functions
static marketing      Pages Functions + D1
```

D1 tables: users, sessions, stories, usage_events, pro_waitlist, newsletter_signups, auth_attempts.

Passwords use PBKDF2-SHA256 through WebCrypto. Session tokens are stored hashed. Mutating requests check the Origin header. Auth and newsletter posts are rate limited.

Map tiles come from OpenFreeMap. Weather and air quality come from Open-Meteo. Satellite imagery comes from NASA GIBS. Terrain uses public elevation tiles.
