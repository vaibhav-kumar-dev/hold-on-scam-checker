# Hold On

**Check it before you tap.** An iPhone and Android app for the moment a strange message arrives. Paste it, show a screenshot, or answer five questions about a phone call. You get one clear answer, and the words that gave it away.

**[Try it in your browser](https://vaibhav-kumar-dev.github.io/hold-on-scam-checker/)**. It is the real app, running inside the page. On a phone it opens full screen.

![The start screen, a pasted message, a trap and a message to be careful with](docs/screens-1.jpg)

## What it does

- **Message.** Marks the words that are part of a trick and says why, in plain words. Then three things to do now.
- **Picture.** Reads the words in a screenshot on the phone itself. The picture is not sent anywhere.
- **Call.** If the caller is still on the line, it first gives you one sentence to say so that you can hang up. Then five yes or no questions.
- **I already tapped or paid.** Steps to tick off, and the official number for the United States, the United Kingdom, Canada, Australia or India.
- **Ask my person.** Opens a text message to someone you trust. Links in it are broken on purpose, so that nobody can tap them.
- **Practice.** Ten messages, real or trap. Drag them left or right.

![Hanging up, a question about the call, a screenshot that was read, and the practice game](docs/screens-2.jpg)

## How it decides

There is no AI service behind it. The rules in [`lib/checker.ts`](lib/checker.ts) look for the tricks that scam messages share: a rush, a small fee, a new number that needs money, a request for a code, a link that does not look right. Every rule carries the sentence that the person will read. That is why it works in airplane mode, answers at once, and can always show what it found.

It never says that a message is safe. The best answer it gives is "Nothing strange found."

It can be wrong. It knows the usual tricks, not every trick.

## What it keeps

Past checks, your trusted person and your country stay on the phone. There is no account, no server and no tracking. The browser version loads everything from its own site.

## Run it

You need Node 20 or newer, [Bun](https://bun.sh), and Xcode or Android Studio for a phone build.

```bash
bun install
bun run web          # in the browser
bun run android      # on an Android phone or emulator
bun run ios          # on an iPhone or simulator
bun run test         # the rules, against typical messages
bun run typecheck
```

Reading pictures needs a real build, because it uses a small native module (`modules/read-picture`): Apple Vision on iPhone and ML Kit on Android. It does not work in Expo Go.

`bun run build:site` builds the public page into `dist`.

## Where things are

| Folder | What is in it |
| --- | --- |
| `app` | The screens (Expo Router) |
| `lib/checker.ts` | The rules, for messages and for calls |
| `lib/help.ts` | The steps after a mistake, and the official places to report |
| `lib/hold-on-ui.tsx` | The pearl, the buttons, the type |
| `modules/read-picture` | Reads a picture on the phone: Swift, Kotlin, and Tesseract for browsers |
| `web` | The page around the browser version |

Built with Expo and React Native. The first screens were started in Lovable, the rest was finished in code.

All names, numbers and links in the sample messages are made up. The phone numbers for reporting are the official ones, checked on 30 December 2026.
