# Contributing to AIRWISE AI

Thank you for your interest in improving AIRWISE AI! We welcome community contributions to advance open-science environmental health tools.

## Development Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/NateshKannaR/AirQuality.git
   cd AirQuality
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (optional for local LLM responses):
   ```bash
   cp .env.example .env.local
   ```
4. Start local development server:
   ```bash
   npm run dev
   ```

## Code Quality Standards
- **TypeScript Strict Mode**: Ensure all types and interfaces are strictly typed with zero implicit `any`.
- **Linting & Code Style**: Run `npm run lint` before committing.
- **Type Checking**: Run `npm run typecheck` to verify complete type safety.
- **Testing**: Run `npm test` to execute Vitest unit tests and `npm run test:e2e` for Playwright browser tests.
- **Full Verification**: Run `npm run check` to execute linting, typechecking, and unit tests in sequence.
