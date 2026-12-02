# Telo

Send money home in naira. Telo is being built for the Celo "Agents Open for Business" hackathon (Stablecoin Corridors track).

## Status: practice mode

The app uses a made-up rate. It sends no transactions and no money moves. Sign-in, Telegram, the database and real Celo payments are not built yet.

## Run it

```
npm install
npm run dev
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Honest notes

- Approvals work once and expire after 30 minutes.
- The daily limit is 10 USD₮.
- Practice data is kept in memory and is lost on restart.
