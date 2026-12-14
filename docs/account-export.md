# Account export

A signed-in user downloads every row Zenith stores about their account (GDPR right of access and portability). The route lives in `apps/api/src/modules/account/`; the settings page calls it from the "Download my data" button.

## Route

`GET /api/me/export`, with the session cookie of a verified account. An anonymous request is refused with `401`, an unverified one with `403`.

The answer is JSON with `Content-Disposition: attachment; filename="zenith-account.json"` and `Cache-Control: no-store`.

## Content

| Key | Source | Fields |
| --- | --- | --- |
| `exportedAt` | server clock | date of the export |
| `profile` | `user` | id, name, username, email, emailVerified, createdAt, updatedAt |
| `sessions` | `session` | createdAt, expiresAt, ipAddress, userAgent |
| `signInMethods` | `account` | providerId, createdAt |
| `locations` | `location` | name, latitude, longitude, createdAt |
| `notificationRules` | `notification_rule` | kind, threshold, minSeverity, locationId, cooldownMinutes, enabled, createdAt |
| `notificationDevices` | `notification_device` | expoPushToken, platform, createdAt |
| `preferences` | `user_preference` | sourcePreferences, updatedAt |

## Never exported

Secrets stay on the server: the password hash, session tokens, OAuth access, refresh and id tokens, and the `verification` rows. `apps/api/test/db/account-export.routes.test.ts` checks that none of them appears in the answer.

Deleting the account: [account-deletion.md](account-deletion.md).
