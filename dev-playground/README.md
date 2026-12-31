## Dev Playground

Start it from the root directory of the repository:

```bash
npm run build:node
npm install --prefix dev-playground
npm run playground
```

Then open http://localhost:1234. Start it again after every change in `src`.

The playground runs the code it receives, so it listens only on your own computer. Never expose it to a network.
