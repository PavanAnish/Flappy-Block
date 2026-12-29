<div align="center">
  <img src="./assets/branding/launch.png" alt="Flappy Block logo" width="160" height="160" />

  <h1>Flappy Block</h1>

  <p>A one-touch mobile arcade game built with React Native, Expo, and TypeScript.</p>
</div>

---

## Run locally

1. Install Node.js 22.13+ or 24.3+ (supported Expo SDK versions) and the dependencies with `npm install`.
2. Start the development server with `npm start`.
3. Open the QR code in Expo Go on your phone. Use a compatible Expo Go version for SDK 58. Your phone and computer should be on the same network.

After the ready countdown, tap anywhere in the game to fly. Play Again starts immediately. Pass through gaps to score. Use the pause button to pause or return home. Your best score and sound preference are saved on the device. The HUD shows your progress toward your best, and milestones appear at 10, 25 and 50 points.

## Checks

- `npm run typecheck` checks TypeScript.
- `npm test` runs the game logic tests using Node’s built-in test runner.

## Project layout

- `App.tsx` contains the home, gameplay, pause and game-over interfaces.
- `src/game/` contains physics, collision, scoring and obstacle generation.
- `src/hooks/` contains the frame loop and feedback.
- `src/components/` contains the visual elements.
- `src/storage/` handles local preferences and high scores.
- `assets/sounds/` contains original short synthesized sound effects.

## Production builds

The Expo configuration includes iOS and Android application identifiers. For store builds, configure an Expo account and EAS Build for your project, then provide the platform signing credentials. Device testing and store submission remain separate steps.

## License

Licensed under the [MIT License](./LICENSE). Copyright © 2026 PavanAnish.
