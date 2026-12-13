<div align="center">

# Level 7 · Birthday Invite

**A real-time invite site for a three-person birthday night.**<br>
RSVP, birthday cards, live chat and a 3D chip-in, all from one link.

[**View live site →**](https://birthday-party-19e3c.web.app/)

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Realtime_DB_+_Hosting-FFCA28?logo=firebase&logoColor=black)
![three.js](https://img.shields.io/badge/three.js-r169-000000?logo=threedotjs&logoColor=white)
![No build step](https://img.shields.io/badge/build_step-none-lightgrey)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

<br>

<img src="docs/showcase.jpg" alt="The invite on desktop and mobile: the three birthday people standing in a row under the headline Three birthdays on Level 7" width="100%">

</div>

<br>

## Inside the site

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/feature-pass.jpg" alt="Party pass: a printed-ticket RSVP card next to the RSVP form">
      <p><b>Party pass</b><br>RSVP that stamps a ticket and updates the guest list live for everyone.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/feature-gettingin.jpg" alt="Getting in: a card with the address, route, parking and a masked door code">
      <p><b>Getting in</b><br>Address, route, parking and wifi. The door code unlocks only after a guest RSVPs.</p>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/feature-chipin.jpg" alt="Chip in: a 3D payment card circled by banknotes and coins, next to a receipt">
      <p><b>Chip in</b><br>A three.js scene of notes and coins circling the payment QR, next to a receipt-style breakdown.</p>
    </td>
  </tr>
</table>

## Features

| Feature | What it does |
|---|---|
| **Birthday cards** | A cut-out lineup of the three birthday people. Pick one to open their card and leave a wish. |
| **Party pass** | Going, Maybe or Can't make it, with a stamped ticket and Google Calendar or `.ics` export. |
| **Live board** | Host announcements, every wish and a pinned message, streamed in real time. |
| **Chat** | Floating panel with replies, emoji reactions, custom 3D stickers, typing indicators and a karaoke queue. |
| **Getting in** | Everything needed to arrive, with the door code and wifi gated behind an RSVP. |
| **Chip in** | Interactive three.js payment card with a receipt and a "paid" tick on the guest's pass. |
| **Host mode** | A host key unlocks posting, pinning and a payment tracker. |
| **Works offline** | A service worker caches the app, and guests can opt in to notifications for updates and @mentions. |

## How it works

**No sign-in, still locked down.** Guests never make an account. The database rules ([`database.rules.json`](database.rules.json), 56 validators) check proofs sent in the same write instead:

- A guest can only edit their own RSVP: the write must include a matching `rsvpKeys/$id` entry with a fresh server timestamp.
- Host actions must carry a `hostAuth` entry that matches a key stored in a node nobody can read.
- Every field is type- and length-checked, so the open database can't be filled with junk.

**Hardened hosting.** A strict Content-Security-Policy, `nosniff`, a referrer policy, and camera, microphone and location turned off.

**Fast.** Fonts, three.js and every image are self-hosted. Photos are responsive WebP with `srcset`, and the hero image is preloaded.

## Tech stack

- HTML, CSS and vanilla JavaScript (about 3,200 lines, no framework)
- Firebase Realtime Database and Firebase Hosting
- three.js for the chip-in scene
- Inter Tight and Instrument Serif, self-hosted

## Project structure

```
public/
├── index.html            every section's markup
├── style.css             "studio lookbook" theme: grey paper, dashed pills
├── app.js                Firebase wiring, RSVP, cards, chat, host mode
├── cash.js               three.js chip-in scene
├── sw.js                 service worker (offline, notifications)
├── level7-birthday.ics   calendar invite
└── img/ fonts/ vendor/   self-hosted assets
database.rules.json       Realtime Database security rules
firebase.json             hosting config and security headers
```

## Run locally

```bash
python3 -m http.server 5510 --directory public
```

Open <http://localhost:5510>. To test without touching live data, start the database emulator and add `?emu` to the URL:

```bash
firebase emulators:start --only database
```

## Reuse it for your own event

1. Create a Firebase project with a Realtime Database. Put its config in `firebaseConfig` at the top of `public/app.js`, and its ID in `.firebaserc`.
2. Edit the event details in `public/index.html` and `public/level7-birthday.ics`.
3. Swap the photos in `public/img/`, and replace the placeholder `qr-kyle-duitnow.*` with your own payment QR.
4. Set a host key at `_host/key` in the database, then run `firebase deploy`.

> [!TIP]
> On every deploy, bump the `?v=` numbers in `index.html` and the `CACHE` name in `sw.js`, or returning visitors keep the old files.

## License

The code is [MIT licensed](LICENSE) © 2026 Min Thu Kyaw Khaung. Photos of people and the venue are not covered: see [LICENSE](LICENSE) for details.

---

<sub>This site is now a showcase. The wifi details, door code and payment QR on the live site and in this repo are placeholders.</sub>
