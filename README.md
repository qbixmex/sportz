# Sports App

A TypeScript Node.js sports application with WebSocket integration where live scores can be delivered to multiple clients in real time.

## Getting started

***Install dependencies***

```bash
npm install
```

## Development

```bash
npm run dev
```

## Type checking and build

```bash
npm run typecheck
npm run build
```

The build outputs JavaScript to `dist/`; `npm start` runs that production build.

## Production

```bash
npm start
```

## Test Curl Injection

***Bash Code***

```bash
for i in {1..60};
do curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/matches;
done
```

***Javascript Code***

```bash
for (let i = 0; i < 10; i++) {
  const ws = new WebSocket("ws://localhost:8000/ws");
  ws.open = () => console.log(`Socket ${i} opened`);
  ws.onclose = (e) => console.log(`Socket ${i} closed: ${e.code} ${e.reason}`);
}
```
