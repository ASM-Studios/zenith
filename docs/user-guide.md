# User guide

Zenith shows the weather, the space weather and the sky above a place. There is a web app and a mobile app; both talk to a Zenith server. The technical side is in [architecture.md](architecture.md).

## Web and mobile

| | Web | Mobile |
| --- | --- | --- |
| Language | English or French | English |
| Weather forecast and choice of source | yes | no |
| Space weather and hourly aurora chances | yes | yes |
| Globe with the aurora forecast | yes | no |
| Sun and Moon times | yes | yes |
| Sky map and constellations | yes | no |
| Favorite places | yes | yes |
| Account: create, sign in, sign out | yes | yes |
| Notification rules, data export, account deletion | yes | no |

## Choosing a place

### On the web

Open **Locations**. You can:

- pick a **Country** (optional) and type in **Search a city**. Choosing a result saves it as a favorite at once;
- fill **Name**, **Latitude** and **Longitude**, then press **Add**;
- press **Use my position**, which fills the three fields after your browser's permission, then press **Add**.

**Open** shows the weather of a favorite. The **Weather** and **Sky** pages have a **Place** list to switch between favorites. When you come from the top navigation, pages show your first favorite; **Space weather** has no place list and uses it too. With no favorite, pages ask you to choose a place.

### On mobile

On **Home**, press **Choose a place**, then search a city (with an optional country) or press **Use my position**. The app remembers the place. **Add to favorites** and **Ephemeris** appear once a place is selected.

## Weather (web)

The **Weather** page has **Now**, **Next 48 hours** and **Next 7 days**. Each section shows its **Source**, the licence and the time of the data, and has its own source list. The forecast comes from Open-Meteo or MET Norway; **Automatic** lets Zenith pick, normally Open-Meteo. Your choice is kept in the browser, or with your account when signed in.

Below the forecast, the **Sky** panel gives the Sun and Moon altitude, rise and set, the three twilights and the dark night, in the time zone of the place. **Window** switches between a **Fixed day** (with a **Day** field) and the **Next 24 hours**. On mobile, the **Ephemeris** screen gives the same kind of figures, with **Previous day** and **Next day**.

The apps do not show air quality, pollen or official weather warnings yet, although the server can fetch them.

## Space weather

On the web this is the **Space weather** page, on mobile the **Space weather** tab. It comes from NOAA's Space Weather Prediction Center.

- **Aurora forecast** (web): a globe you can drag and zoom, coloured by the chance of an aurora overhead for the time shown. Under 2 % nothing is drawn, 18 % is the visible threshold, 50 % is likely, 90 % and more very likely. The strongest point of each hemisphere is written below.
- **Geomagnetic activity (Kp)**: the current value from 0 to 9 and the next forecast entries. From 5 the field is stormy (G1 to G5) and auroras reach lower latitudes.
- **Solar wind**: speed, density and magnetic field Bz. A fast wind with a negative Bz favours auroras.
- **Solar flares**: the latest ones, classes A, B, C, M, X from weakest to strongest.
- **Auroral power**: the energy, in GW, deposited in each polar region. Higher means a brighter and wider oval.

A Kp value or a flare says nothing about your own sky. Use the hourly chart for that.

## Hourly aurora chances

This chart covers the next 48 hours for your place. **Show the values hour by hour** opens the table.

| Value | Meaning |
| --- | --- |
| **Sky usable** | 0 to 100 %. What is left of the sky after clouds, twilight, Moon and city lights. Low clouds count much more than high ones. |
| **Aurora score** | 0 to 100 %. The sky usable multiplied by NOAA's chance of an aurora overhead. |
| **Best sky** | The hour with the highest **Sky usable**. It is not the hour with the most aurora. |

The exact formulas are in [aurora_index.md](aurora_index.md). Limits to keep in mind:

- NOAA's aurora forecast only reaches 30 to 60 minutes ahead, so **Aurora score** shows **No data** for later hours.
- The score is not a promise: the NOAA model can underestimate strong storms.
- The chart uses the server's default weather source, not the one you chose on the Weather page.
- The city lights come from a yearly satellite grid. Above 75° north and below 60° south it has no data, and the place counts as dark.

The night-sky index described in [night_sky_index.md](night_sky_index.md) is not in the apps yet.

## Sky map (web)

The **Sky** page draws the stars down to magnitude 5, constellation lines, the Moon, the horizon and the cardinal points. North is at the top and east on the left, as when you look up.

- **Time**: pick a date and time, step with **1 hour earlier** and **1 hour later**, or return to **Now**.
- **Visible constellations**: those at least 15° up tonight, with when, where and how high. Tick **Map** to draw or hide one, or use **Show all** and **Hide all**. Select a name to highlight it; if it is not on the map now, the time jumps to its best moment.

The map ignores clouds and city lights.

## Account

An account is optional. Without one, places and source choices stay on your device.

- **Sign up** with **Name**, **Email** and a **Password** of at least 8 characters, then open the link mailed to you before signing in.
- On the web, your name at the top opens **Settings**. On mobile, use the **Account** tab.

Accounts live on the server you use. On mobile, **Account**, then **Server**, changes it, which signs you out. See [mobile-setup.md](mobile-setup.md).

## Favorites

When you sign in, the favorites saved on the device move to your account. When you sign out, the device no longer shows the account's favorites. On the web, saving a place with the same coordinates again renames it. Remove a favorite with **Remove** (there is no confirmation).

## Alerts

Under **Settings**, **Notification rules**, you can keep up to 20 rules: **Kp index at least**, **Observation indicator at least** or **Weather warning at least**, each with a minimum delay between two notifications.

Do not rely on them yet:

- neither app registers your device for push notifications, so the web and mobile apps receive none;
- the server only checks **Kp index at least** rules, against the current Kp, not the forecast.

## Export and deletion

Both are in **Settings** on the web, also for accounts created on mobile.

- **Download my data** saves `zenith-account.json`. It needs a verified email. Content: [account-export.md](account-export.md).
- **Delete account** asks for your password. It permanently removes the account and what belongs to it: [account-deletion.md](account-deletion.md).

The footer links **Legal notices**, **Privacy** and **Sources and licenses**.

## Offline and old data

Apart from the web weather, new data needs the server. The web app cannot be installed for offline use: reloading it needs a connection.

| What you see | Meaning |
| --- | --- |
| **Saved data from ...: the source is not answering.** | An older copy is shown (web). |
| **This reading is out of date.** | The same, on mobile. |
| **This data is unavailable right now** | Nothing recent enough to show. |

- **Web weather**: if the Zenith server does not answer, your browser asks Open-Meteo or MET Norway directly, then falls back to the copy it saved.
- **Web sky map and Sun and Moon times**: computed in the browser.
- **Mobile**: Sun and Moon times are computed on the phone. City search also works without the server for one downloaded country (the one last selected while online).
- **Space weather**: always from the server, which keeps the last reading for 24 hours.
