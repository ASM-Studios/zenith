# Self-hosting the web app

Each Zenith instance serves its own web app and its own API. Provider quotas are per IP, so an instance does not share them with the official one.

## How the web app reaches the API

The browser calls the origin of the page it was served from. The web container proxies `/api/` and `/ping` to `API_UPSTREAM`, read when the container starts. The compose stack sets it to `http://api:${API_PORT:-3000}`; change it to move the API without rebuilding the image.

Because every call stays on one origin, the API needs no CORS and the session cookie stays first-party. There is no setting to point the web app at another instance: that would need CORS with credentials, cross-site cookies and an auth that does not rely on cookies, and would send every request to a host the page did not come from.

| Variable | Where | Effect |
| --- | --- | --- |
| `API_UPSTREAM` | web container, runtime | Where nginx forwards `/api/` and `/ping` |
| `VITE_API_URL` | web build, optional | Prefix of every API call; empty means the page origin. The compose stack does not set it, so the image calls its own origin |

## Accounts and favorites

Accounts, sessions and synced favorites live in the database of the instance that served the page. An account created on one instance does not exist on another.

## Auth origins

List the public origin of the web app in `BETTER_AUTH_TRUSTED_ORIGINS`, or sign-up and sign-in answer `403 INVALID_ORIGIN` (see [email-verification.md](email-verification.md)).

## Mobile

The mobile app picks its server on the device, see [mobile-setup.md](mobile-setup.md).
