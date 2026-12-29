# react-messenger

The classic web Messenger, rebuilt in React 19 and TypeScript.

Years ago I built this interface as [a pen in HTML and CSS](https://codepen.io/dipo1/pen/vqOPpY). This 2026 version brings the idea back as a working application.

- Conversations with one person or a group, unread counts, presence, and search through names and messages
- Messages grouped by author and time, reactions, and sent, delivered and seen
- A colour and an emoji for each conversation
- Everything is still there after a reload
- One, two or three columns, depending on the screen

There is no server: the people are made up, and timers play their part.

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
