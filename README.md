# Christmas Countdown

Satirical countdown to Christmas built with Astro.

## Songs

The vinyl button plays music from YouTube, configured in `src/data/songs.txt`, one entry per line.

A playlist link is read live by YouTube, so songs added to the playlist show up on the site without a new deploy. It plays in shuffle mode:

```text
https://music.youtube.com/playlist?list=PLAYLIST_ID
```

Single songs also work, as a full link or just the 11-character video id (when a playlist is listed, single songs are ignored):

```text
https://www.youtube.com/watch?v=VIDEO_ID
https://youtu.be/VIDEO_ID
VIDEO_ID
```

Blank lines and lines starting with `#` are ignored. When the file has no valid entries, the player is hidden.
The YouTube player is only downloaded after the first click on the vinyl.

## Render modes

The page picks how much to draw when it loads:

- **normal**: everything.
- **compact**: for TVs and devices with 2 GB of memory or 2 cores or less. Same party, prepared in advance and drawn one scene at a time: the lights are a single picture, the snow has fewer flakes at 30 fps and stops during the shooting gallery, and the gifs are strips of frames, two at a time.

If a device looks capable but stays under 22 fps for a few seconds, the page switches to compact mode by itself. Add `?mode=compact` or `?mode=normal` to the URL to force one.

After adding or changing a gif in `public/assets/gifs`, run `npm run strips` to rebuild the strips used by compact mode.

## Tests

```sh
npm test
```

Runs the unit tests in `src/lib/*.test.js` with Node's built-in test runner.

---

# Astro Starter Kit: Basics

```sh
npm create astro@latest -- --template basics
```

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/withastro/astro/tree/latest/examples/basics)
[![Open with CodeSandbox](https://assets.codesandbox.io/github/button-edit-lime.svg)](https://codesandbox.io/p/sandbox/github/withastro/astro/tree/latest/examples/basics)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/withastro/astro?devcontainer_path=.devcontainer/basics/devcontainer.json)

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

![just-the-basics](https://github.com/withastro/astro/assets/2244813/a0a5533c-a856-4198-8470-2d67b1d7c554)

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src/
│   ├── layouts/
│   │   └── Layout.astro
│   └── pages/
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
