# react-messenger

The classic web Messenger, rebuilt in React 19 and TypeScript.

**Try it:** https://dipo1.github.io/react-messenger/

Years ago I built this interface as [a pen in HTML and CSS](https://codepen.io/dipo1/pen/vqOPpY) ([source](https://gist.github.com/dipo1/9eb777ebe56dbfb3f9e6641601584f24)). It was a picture of a messenger: the panels opened, but nothing could be sent. This 2026 version keeps its layout and makes it work.

- Conversations with one person or a group, unread counts, presence, and search through names and messages
- Messages grouped by author and time, reactions, and sent, delivered and seen
- New conversations with one person or several, photos, and deleting messages or whole conversations
- A colour and an emoji for each conversation
- Everything is still there after a reload
- One, two or three columns, depending on the screen

There is no server: the people are made up, and timers play their part. The pen's buttons for voice messages, GIFs and other files are left out, and calls are switched off, because nobody is there to take them. [media-streaming-js](https://github.com/dipo1/media-streaming-js) has the calls.

## Run

Requires Node 22.12 or later.

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build    # checks the types, then builds into dist/
```

## How it fits together

| File | |
|---|---|
| `src/state/messenger.ts` | A pure reducer with every change that can happen, and the search |
| `src/state/useMessenger.ts` | Runs the reducer, saves the state and plays the other people |
| `src/components` | The interface. It holds only what concerns the screen, such as an open picker |
| `src/data` | The people and what they wrote so far |

React and React DOM are the only runtime dependencies. To connect a real server, replace the timers in `useMessenger.ts` with a socket that dispatches the same actions: `status`, `typing` and `receive`.

## License

[MIT](LICENSE)

Not affiliated with Meta. Messenger is a trademark of its owner.
