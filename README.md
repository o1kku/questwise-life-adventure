# Questwise Life Adventure

Build "Questline", a gamified personal growth app: an RPG-style companion for learning, career and wellbeing. Hackathon demo: everything is mocked, no backend. Put all mock data in src/data/mock.ts and all state in a zustand store (src/store/game.ts).

Style: dark theme, playful RPG feel, rounded cards, glowing progress bars, motion animations. Path colors: Learning = violet, Body = orange, Mind = teal, Nutrition = green.

Model:

- User: name, level, xp, stats INT (Learning), VIT (Body), WIS (Mind), NRG (Nutrition), each 0–100.

- Quests: title, path, durationMin, xp, statGain, scheduledAt, status todo/done.

- XP to next level = round(100 * level^1.5).

Layout: left sidebar (Hub, Calendar, Insights), main content.

Hub page:

- Center: an avatar character drawn with simple SVG shapes, with a level badge.

- XP bar and 4 stat bars with path colors.

- "Today's quests" list (5 quests across paths). Checking a quest animates "+XP" floating into the XP bar and raises the matching stat.

- When xp exceeds the threshold: level-up modal with confetti (canvas-confetti).

- AI companion card with a friendly message, e.g. "You have a 40 min gap at 14:00. I added a 25 min Python exercise and a 10 min walk."

Make Hub fully working first; Calendar and Insights can be placeholders.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0d7815f7-515c-48f7-892f-59ac591716f6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
