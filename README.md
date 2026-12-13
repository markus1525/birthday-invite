# Birthday Invite: Level 7

A live, real-time invite site for a three-person birthday sleepover. Guests RSVP, sign each other's birthday cards, chat, queue karaoke songs, find their way in and chip in for the night, all from one link.

**Live:** [birthday-party-19e3c.web.app](https://birthday-party-19e3c.web.app/)

<p>
  <img src="docs/mobile.png" alt="Mobile hero: the three birthday people standing in a row, with a name switcher" width="260">
  &nbsp;
  <img src="docs/desktop.png" alt="Desktop: the party pass sheet asking for a name and an RSVP answer" width="560">
</p>

Plain HTML, CSS and JavaScript with no framework and no build step, backed by Firebase Realtime Database and Firebase Hosting. About 3,200 lines in total.

## Features

- **Birthday cards.** A lineup of the three birthday people as cut-outs. Pick one to open their card and leave a wish.
- **Party pass (RSVP).** Guests answer Going, Maybe or Can't make it and get a stamped ticket. The guest count updates live for everyone, and guests can add the night to Google Calendar or download an `.ics` file.
- **Live board.** Host announcements, every wish and a pinned message, all streamed in real time.
- **Chat.** A floating chat panel with replies, emoji reactions, custom 3D stickers, typing indicators and a karaoke song queue.
- **Getting in.** Address, route, parking fees, door code and wifi in one card. The door code and wifi stay hidden until the guest has saved a party pass.
- **Chip in.** A three.js scene where notes and coins circle a payment QR card that turns toward you.
- **Host mode.** Hosts unlock posting, pinning and a payment tracker with a host key.
- **Offline and notifications.** A service worker caches the app shell, and guests can opt in to notifications for host updates, wishes and @mentions while the page is open.

## How it works

**No accounts, still locked down.** Guests never sign in. The database rules (`database.rules.json`, 56 validators) use same-write proofs instead:

- To edit their RSVP, a guest's write must include a matching `rsvpKeys/$id` entry with a fresh server timestamp.
- Host actions must carry a `hostAuth` entry matching a key stored in an unreadable `_host` node.
- Every field is type- and length-checked, so the open database can't be filled with junk.

**Security headers.** Firebase Hosting sends a strict Content-Security-Policy, `nosniff`, a referrer policy and a permissions policy that turns off camera, microphone and location.

**Performance.** Fonts (Inter Tight and Instrument Serif), three.js and every image are self-hosted. Photos are responsive WebP with `srcset`, and the hero image is preloaded.

## Project structure

```
public/
  index.html                 markup for every section
  style.css                  the "studio lookbook" theme: grey paper, dashed pills
  app.js                     Firebase wiring, RSVP, cards, chat, host mode, countdown
  cash.js                    three.js chip-in scene
  sw.js                      service worker (offline shell, notifications)
  level7-birthday.ics        calendar invite
  img/  fonts/  vendor/      self-hosted assets
database.rules.json          Realtime Database security rules
firebase.json                hosting config and security headers
```

## Run it locally

```bash
python3 -m http.server 5510 --directory public
```

Then open <http://localhost:5510>. To test without writing to the live database, add `?emu` to the URL and start the emulator:

```bash
firebase emulators:start --only database
```

## Reuse it for your own event

1. Create a Firebase project with a Realtime Database, then put your config in `firebaseConfig` at the top of `public/app.js`.
2. Update `.firebaserc` with your project ID.
3. Edit the event details in `public/index.html` and `public/level7-birthday.ics`.
4. Replace the photos in `public/img/` and the placeholder `img/qr-kyle-duitnow.*` with your own payment QR.
5. Set a host key at `_host/key` in the database, then deploy:

```bash
firebase deploy
```

After each deploy, bump the `?v=` numbers in `index.html` and the `CACHE` name in `sw.js`, or returning visitors will keep the old files.

## Notes

The wifi details and the payment QR in this repo are placeholders, and the door code lives only in the database. The real values were shared with guests on the live site for the event.
