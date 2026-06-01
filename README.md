# 🏆 Call of Customer

> **The Ultimate Real-Time Voice CX Trainer & Battle Arena**

Call of Customer is a game-show styled, full-stack, real-time voice training grounds for Customer Experience (CX) professionals and operators. Whether practicing solo or battling head-to-head in cooperative multiplayer rooms, players must handle randomized, multi-tier-rage customer complaints. Incorporating voice recognition, AI-powered sentiment and resolution scoring (powered server-side by the **Gemini API**), retro-synth soundscapes, custom hardware haptic triggers, and real-time multiplayer coordination, Call of Customer gamifies active-listening and conflict resolution like never before.

<img width="1233" height="1290" alt="Screenshot at Jun 01 22-42-25" src="https://github.com/user-attachments/assets/da7ed557-6cd9-4c95-9ac1-b5b73f309fb8" />

---

## Design Philosophy & Aesthetic
Call of Customer embraces a high-contrast **Industrial Cyberpunk / Retro Game-Show Theme**. 
- **Palette**: Pitch-black canvas backgrounds (`#0a0f1d`) paired with neon-vibrant rose (Empathy), sky-blue (Professionalism), amber-yellow (Bonus/Scores), and royal purple (Multiplayer).
- **Typography**: Display elements rendered in clean, high-impact Sans-serifs coupled with "JetBrains Mono" metrics dashboards.
- **Micro-interactions**: Animated state-feedback, sound effect triggers, SVG performance charts, and mobile WebHaptic indicators.

---

## Core Technologies

- **Frontend**: React 18+ with TypeScript & Vite, styling driven exclusively by Tailwind CSS.
- **Animations**: `motion` layout and micro-transitions.
- **Audio Processing**: High-fidelity procedural audio node-synth generator (Web Audio API) for instant latency-free feedback.
- **Data Visualization**: **D3.js** powering dynamic SVGs for interactive historical skill tracking (Empathy vs. Professionalism trends).
- **Real-Time Backend**: Sandboxed Node.js/Express server orchestration with persistent state-room architectures.
- **Evaluation Engine**: Server-side Google Gemini structured JSON pipelines verifying five dimensions of quality assurance.

---

## Architecture Design

```
                     ┌────────────────────────────────┐
                     │          Web Browser           │
                     │  (Vite + React 18 Single Page)  │
                     └───────────────┬────────────────┘
                                     │
             ┌───────────────────────┼───────────────────────┐
             ▼                       ▼                       ▼
   ┌───────────────────┐   ┌───────────────────┐   ┌───────────────────┐
   │  Web Audio Synth  │   │  Web Speech API   │   │     D3 Engine     │
   │   (Sound FX)      │   │  (Voice Dictate)  │   │  (Skill Trends)   │
   └───────────────────┘   └───────────────────┘   └───────────────────┘
                                     │
                                     ▼ (Express API /api/rooms)
                     ┌────────────────────────────────┐
                     │         Express Server         │
                     │   (Room & Game Manager, ESM)   │
                     └───────────────┬────────────────┘
                                     │
                                     ▼ (Google GenAI SDK)
                     ┌────────────────────────────────┐
                     │      Gemini AI Evaluation      │
                     │  (Structured JSON Validation)  │
                     └────────────────────────────────┘
```

---

## Key Backend Interfaces & Scoring Engines

### 1. Difficulty-Enhanced Multipliers
In Call of Customer, resolving a simple dispute behaves differently than cooling down a total crisis. Inside `server.ts`, complaints have associated difficulty values that map to proportional score modifiers:
- **Easy Mode**: `x1.0` Base rating
- **Medium Mode**: `x1.1` Rage offset multiplier
- **Hard Mode**: `x1.3` Extended panic bonus
- **Nightmare (Karen Mode)**: `x1.5` Maximum damage control multipliers

```typescript
// server.ts - Difficulty and Score Normalization Pipeline
const difficultyStr = (comp.difficulty || 'medium').toLowerCase();
let diffMultiplier = 1.1;

if (difficultyStr === 'easy') diffMultiplier = 1.0;
else if (difficultyStr === 'medium') diffMultiplier = 1.1;
else if (difficultyStr === 'hard') diffMultiplier = 1.3;
else if (difficultyStr === 'nightmare') diffMultiplier = 1.5;

const originalScore = scoreResult.score;
const finalScore = Math.min(100, Math.floor(originalScore * diffMultiplier));

scoreResult.originalScore = originalScore;
scoreResult.difficultyMultiplier = diffMultiplier;
scoreResult.difficultyApplied = difficultyStr;
scoreResult.score = finalScore;
```

### 2. Multi-Dimensional Quality Assurance Model
The server enforces Gemini reasoning across five core pillars:
* **Empathy**: Validating apologetic triggers and sentiment care.
* **Professionalism**: Ensuring corporate-aligned, clear phrasing.
* **Clarity**: Structural coherence.
* **Resolution**: Action-driven refunds, waivers, or support escalation.
* **Retention**: Calculated probability of preserving the client.

---

## Forking & Contributing

Ready to deploy or improve the CX Battle Arena? Follow these straightforward developer steps:

### 1. Repository Setup
```bash
# Clone and enter workspace
git clone https://github.com/harishkotra/call-of-customer.git
cd call-of-customer

# Install initial dependencies
npm install
```

### 2. Local Environment Variables
Create a standard local environment variable file `.env` at root:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
```
*(Optional: Define other environment configs inside `.env.example` as standard practice).*

### 3. Execution Commands
```bash
# Boot development server (Express backend + Vite HMR)
npm run dev

# Run Quality Assurance check (TypeScript + Linter)
npm run lint

# Build production distributable
npm run build

# Direct Production Execution
npm run start
```

---

## Future Roadmap Ideas & Extension Proposals
If you are planning to contribute or fork this codebase, here are several high-impact features you can try implementing:

1. **🎙️ Native WebRTC Voice Channels**: Implement server-reflective audio rooms for real-time multiplayer cross-talk or multi-judge panels.
2. **🛡️ Custom Archetype Matrix Editor**: Design an administrative portal to upload custom customer characters, rage curves, and unique prompt constraints via JSON.
3. **📊 Historical Progression API & Leaderboard**: Pair MongoDB or Firebase Firestore to store global historical performance calibrations instead of relying purely on client-side `localStorage`.
4. **🎭 Real-Time Text-to-Speech (TTS) Rage Audio**: Employ Google Cloud TTS or Gemini Live APIs to read customer complaints with actual scaling volume and emotional tones based on current frustration points.
