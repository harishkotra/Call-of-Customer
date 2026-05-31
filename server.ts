import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { CUSTOMER_ARCHETYPES, INITIAL_COMPLAINTS, AVATAR_EMOJIS_LIST } from './src/constants.ts';
import { GameRoom, Player, PlayerResponse, Complaint, ScoreBreakdown, Difficulty, Category } from './src/types.ts';

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// In-Memory Multiplayer Game Rooms
const rooms: { [id: string]: GameRoom } = {};

import fs from 'fs';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

// Load firebase-applet-config.json safely
const firebaseConfigPath = path.join(process.cwd(), 'firebase-applet-config.json');
let db: any = null;

if (fs.existsSync(firebaseConfigPath)) {
  try {
    const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));
    const firebaseApp = initializeApp(firebaseConfig);
    db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);
    console.log('Firebase successfully initialized on Server!');
  } catch (err) {
    console.error('Failed to parse/initialize Firebase database config: ', err);
  }
}

// Firestore and In-Memory Hybrid Storage
async function getRoom(roomId: string): Promise<GameRoom | null> {
  const normalizedId = roomId.trim().toUpperCase();
  if (db) {
    try {
      const docRef = doc(db, 'rooms', normalizedId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const val = docSnap.data() as GameRoom;
        rooms[normalizedId] = val;
        return val;
      }
    } catch (err) {
      console.error(`Firebase direct doc get error for ${normalizedId}: `, err);
    }
  }
  return rooms[normalizedId] || null;
}

async function saveRoom(room: GameRoom): Promise<void> {
  const normalizedId = room.id.trim().toUpperCase();
  rooms[normalizedId] = room;
  if (db) {
    try {
      const docRef = doc(db, 'rooms', normalizedId);
      await setDoc(docRef, room);
    } catch (err) {
      console.error(`Firebase direct doc write error for ${normalizedId}: `, err);
    }
  }
}

// Lazy-initialized Gemini AI Client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Robust content generation helper with backoff retries and model backup fallback
async function generateContentWithRetryAndFallback(
  ai: GoogleGenAI,
  params: {
    contents: string | any;
    config?: any;
  }
): Promise<any> {
  const models = ['gemini-3.5-flash', 'gemini-3.1-flash-lite'];
  let lastError: any = null;

  for (const modelName of models) {
    let attempts = 3;
    let delay = 350;

    for (let i = 0; i < attempts; i++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: params.contents,
          config: params.config,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        console.warn(`Gemini Warning - Attempt ${i + 1} with model ${modelName} failed: `, err.message || err);
        
        const status = err.status || (err.error && err.error.code);
        if (status === 400 || status === 403 || status === 404) {
          break;
        }
        
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2;
      }
    }
  }

  throw lastError || new Error('All model generation attempts failed.');
}

// Generate a random 4-letter join code
function generateRoomId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Safeguard against collisions
  if (rooms[result]) {
    return generateRoomId();
  }
  return result;
}

// Select a random sample element
function getRandomArrayElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// High-fidelity fallback evaluations when AI key is missing
function generateSimulatedEvaluation(transcript: string, complaintText: string, archetypeId: string): ScoreBreakdown {
  const wordCount = transcript.trim().split(/\s+/).length;
  const lowercase = transcript.toLowerCase();
  
  let empathy = Math.floor(Math.random() * 25) + 65; // base 65-90
  let professionalism = Math.floor(Math.random() * 25) + 65;
  let resolution = Math.floor(Math.random() * 25) + 65;
  let retention = Math.floor(Math.random() * 25) + 65;

  if (lowercase.includes('sorry') || lowercase.includes('apologize') || lowercase.includes('understand')) {
    empathy += 10;
  }
  if (lowercase.includes('refund') || lowercase.includes('fix') || lowercase.includes('solve')) {
    resolution += 10;
  }
  if (lowercase.includes('sir') || lowercase.includes('maam') || lowercase.includes('please')) {
    professionalism += 8;
  }
  if (wordCount < 4) {
    empathy = Math.max(20, empathy - 40);
    professionalism = Math.max(20, professionalism - 30);
    resolution = Math.max(10, resolution - 50);
  }

  // Cap scores to 100
  empathy = Math.min(100, empathy);
  professionalism = Math.min(100, professionalism);
  resolution = Math.min(100, resolution);
  retention = Math.min(100, Math.floor((empathy + resolution + professionalism) / 3) + (Math.random() * 10 - 5));
  retention = Math.min(100, Math.max(0, retention));

  const totalScore = Math.floor((empathy * 0.3) + (professionalism * 0.25) + (resolution * 0.25) + (retention * 0.2));

  // Humoristic reactions
  let badge = "😬 Customer still ready to throw a chair.";
  let feedback = "We didn't hear enough solution keywords. You need a firmer offer!";
  let roast = "Apology had the emotional depth of a printer manual.";

  if (totalScore >= 90) {
    badge = "🔥 Saved that customer!";
    feedback = "Phenomenal! You handled the situation with masterclass style, offering direct accountability and immediate comfort.";
    roast = "Corporate wants your promotion before you replace their entire board of directors.";
  } else if (totalScore >= 75) {
    badge = "🏆 Corporate is highly pleased.";
    feedback = "Solid professional handling. You acknowledged the issue and proposed a clear fix quickly.";
    roast = "Not bad, but your customer service voice is so fake the customer wondered if they were chatting with a dishwasher.";
  } else if (totalScore >= 50) {
    badge = "😬 Customer looks ready for a fight.";
    feedback = "Moderate attempts. The customer accepted the solution but didn't feel genuinely cared for.";
    roast = "You apologized but it sounded like you were reading off a warning label.";
  } else {
    badge = "💀 Customer has posted on Twitter.";
    feedback = "Disastrous interaction. The customer has already requested manager escalation and closed their account.";
    roast = "That apology was so brief and cold, it caused a 40% stock plunge in our client-relations division.";
  }

  return {
    score: totalScore,
    empathy,
    clarity: Math.floor(Math.random() * 15) + 80,
    professionalism,
    resolution,
    retention,
    feedback,
    roast,
    judgeBadge: badge,
  };
}

// ---------------- API ENDPOINTS ----------------

// Create a Room
app.post('/api/rooms', async (req, res) => {
  const { hostName, hostAvatarEmoji } = req.body;
  const roomId = generateRoomId();
  const hostId = 'p_host_' + Math.random().toString(36).substring(3, 8);

  const host: Player = {
    id: hostId,
    name: hostName || 'Host Leader',
    avatarEmoji: hostAvatarEmoji || '🦊',
    score: 0,
    ready: true,
    isHost: true,
  };

  const newRoom: GameRoom = {
    id: roomId,
    hostId,
    status: 'lobby',
    currentRound: 1,
    totalRounds: 3,
    complaint: null,
    players: { [hostId]: host },
    responses: {},
    roundDuration: 45,
  };

  await saveRoom(newRoom);

  res.json({ roomId, player: host, room: newRoom });
});

// Join a Room
app.post('/api/rooms/join', async (req, res) => {
  const { roomId, playerName, playerAvatarEmoji } = req.body;
  const cId = roomId ? roomId.trim().toUpperCase() : '';
  const room = await getRoom(cId);

  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  if (room.status !== 'lobby') {
    return res.status(400).json({ error: 'The game has already started!' });
  }

  const playerId = 'p_' + Math.random().toString(36).substring(3, 8);
  const player: Player = {
    id: playerId,
    name: playerName || 'Player',
    avatarEmoji: playerAvatarEmoji || getRandomArrayElement(AVATAR_EMOJIS_LIST),
    score: 0,
    ready: false,
    isHost: false,
  };

  room.players[playerId] = player;
  await saveRoom(room);

  res.json({ player, room });
});

// Polling Room Info
app.get('/api/rooms/:roomId', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const room = await getRoom(roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  res.json(room);
});

// Toggle Player Ready State
app.post('/api/rooms/:roomId/ready', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const { playerId, ready } = req.body;
  const room = await getRoom(roomId);

  if (!room) return res.status(404).json({ error: 'Room not found' });
  if (room.players[playerId]) {
    room.players[playerId].ready = ready;
    await saveRoom(room);
    res.json(room);
  } else {
    res.status(404).json({ error: 'Player not found' });
  }
});

// Start Game
app.post('/api/rooms/:roomId/start', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const room = await getRoom(roomId);

  if (!room) return res.status(404).json({ error: 'Room not found' });

  // Move to reveal screen & trigger complaint generation
  room.status = 'reveal';
  room.currentRound = 1;
  room.responses = {};

  // For multiplayer, choose category dynamically
  const categories: Category[] = ['Ecommerce', 'Restaurant', 'Telecom', 'Airline', 'Banking', 'Hotel'];
  const cat = getRandomArrayElement(categories);
  const diffs: Difficulty[] = ['easy', 'medium', 'hard', 'nightmare'];
  const diff = getRandomArrayElement(diffs);

  let tempComplaint: Complaint | null = null;
  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Generate a realistic frustrated customer complaint. Keep it under 30 words. Make it emotionally expressive. 
Category specified is: "${cat}". Difficulty level is: "${diff}".
Pick one corresponding customer archetype from these IDs: karen, dad, grandpa, techbro, luxury, student, passive, panic, crypto, corporate.
Return a valid JSON output matching this schema:
{
  "text": "The text of the complaint",
  "category": "${cat}",
  "difficulty": "${diff}",
  "archetypeId": "the picked archetype ID",
  "archetypeName": "The name of the archetype",
  "avatarEmoji": "the single corresponding symbol emoji"
}`;
      const apiRes = await generateContentWithRetryAndFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(apiRes.text?.trim() || '{}');
      if (parsed.text) {
        tempComplaint = {
          id: 'comp_' + Math.random().toString(36).substring(3, 8),
          text: parsed.text,
          category: parsed.category || cat,
          difficulty: parsed.difficulty || diff,
          archetypeId: parsed.archetypeId || 'karen',
          archetypeName: parsed.archetypeName || 'Frustrated Customer',
          avatarEmoji: parsed.avatarEmoji || '😤',
        };
      }
    } catch (e) {
      console.error('Failed to generate AI complaint for start, resorting to static: ', e);
    }
  }

  // Fallback to static complaint if AI fails or key is missing
  if (!tempComplaint) {
    const staticComp = getRandomArrayElement(INITIAL_COMPLAINTS);
    const arch = CUSTOMER_ARCHETYPES.find(a => a.id === staticComp.archetypeId);
    tempComplaint = {
      id: 'comp_' + Math.random().toString(36).substring(3, 8),
      text: staticComp.text,
      category: staticComp.category,
      difficulty: staticComp.difficulty,
      archetypeId: staticComp.archetypeId,
      archetypeName: arch?.name || staticComp.archetypeName,
      avatarEmoji: arch?.emoji || staticComp.avatarEmoji,
    };
  }

  room.complaint = tempComplaint;
  room.timerStartedAt = Date.now() + 5000; // start countdown in 5s
  
  await saveRoom(room);
  res.json(room);
});

// Switch Room to Recording/Answering state
app.post('/api/rooms/:roomId/recording', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const room = await getRoom(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  room.status = 'recording';
  room.timerStartedAt = Date.now();
  await saveRoom(room);
  res.json(room);
});

// Single-Click Player Submits Transcript & AI Evaluates it
app.post('/api/rooms/:roomId/submit-response', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const { playerId, transcript, powerup } = req.body;
  const room = await getRoom(roomId);

  if (!room) return res.status(404).json({ error: 'Room not found' });
  const p = room.players[playerId];
  if (!p) return res.status(404).json({ error: 'Player not found' });

  // Prep Player Response entry
  room.responses[playerId] = {
    playerId,
    playerName: p.name,
    transcript: transcript || '(Silence)',
    submitted: true,
    scoreBreakdown: null,
    loading: true,
  };

  await saveRoom(room);
  res.json({ success: true, message: 'Response received, evaluating...' });

  // Run AI evaluation in Background to not block client
  (async () => {
    try {
      const activeRoom = await getRoom(roomId) || room;
      const comp = activeRoom.complaint;
      if (!comp) return;

      let scoreResult: ScoreBreakdown;
      const ai = getGeminiClient();

      if (ai && transcript && transcript.trim().length > 0) {
        const prompt = `Evaluate the user's customer service response to this customer complaint.
Complaint text: "${comp.text}"
Customer Archetype: ${comp.archetypeName} (${comp.category} department)
User's voice transcript response: "${transcript}"
Applied Powerup: ${powerup || 'None'}

Evaluate the response details strictly but with high humor.
Provide an output JSON directly wrapping these exact keys:
{
  "score": integer (range 0 to 100),
  "empathy": integer (range 0 to 100),
  "clarity": integer (range 0 to 100),
  "professionalism": integer (range 0 to 100),
  "resolution": integer (range 0 to 100),
  "retention": integer (range 0 to 100),
  "feedback": "A conversational overview of their response, highlighting what was good and bad.",
  "roast": "A sarcastic, funny roast evaluating their poor service skills and language choices.",
  "judgeBadge": "badge line, select one: '🔥 Saved that customer.', '🏆 Corporate wants your promotion.', '😬 Customer ready to throw a chair.', '💀 Customer has posted on Twitter.'"
}`;

        const apiRes = await generateContentWithRetryAndFallback(ai, {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const parsed: ScoreBreakdown = JSON.parse(apiRes.text?.trim() || '{}');
        
        // Modifiers for Powerups
        if (powerup === 'empathy_boost') {
          parsed.empathy = Math.min(100, (parsed.empathy || 75) + 8);
          parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.95 + 5));
        } else if (powerup === 'resolution_genius') {
          parsed.resolution = Math.min(100, (parsed.resolution || 75) + 10);
          parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.95 + 6));
        } else if (powerup === 'customer_whisperer') {
          parsed.retention = Math.min(100, (parsed.retention || 75) + 10);
          parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.95 + 6));
        } else if (powerup === 'fast_response') {
          parsed.professionalism = Math.min(100, (parsed.professionalism || 75) + 5);
          parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.97 + 3));
        }

        scoreResult = parsed;
      } else {
        // Falling back to smart offline simulator
        scoreResult = generateSimulatedEvaluation(transcript, comp.text, comp.archetypeId);
      }

      // Apply difficulty multiplier to final score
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

      // Record final calculations
      const resp = activeRoom.responses[playerId];
      if (resp) {
        resp.scoreBreakdown = scoreResult;
        resp.loading = false;
        
        // Save score to general player stats
        activeRoom.players[playerId].score += scoreResult.score;
        activeRoom.players[playerId].lastScoreBreakdown = scoreResult;
      }

      // Check if all active players in this lobby have finished submitting
      const totalPlayersCount = Object.keys(activeRoom.players).length;
      const submittedResponsesCount = Object.keys(activeRoom.responses).filter(pid => activeRoom.responses[pid].submitted && !activeRoom.responses[pid].loading).length;

      if (submittedResponsesCount >= totalPlayersCount) {
        activeRoom.status = 'results';
        activeRoom.resultsShownAt = Date.now();
      }

      await saveRoom(activeRoom);

    } catch (err) {
      console.error('BG evaluation failed: ', err);
      const activeRoom = await getRoom(roomId) || room;
      const resp = activeRoom.responses[playerId];
      if (resp) {
        resp.loading = false;
        resp.error = 'Unable to score response';
        resp.scoreBreakdown = generateSimulatedEvaluation(transcript, activeRoom.complaint?.text || '', 'karen');
        await saveRoom(activeRoom);
      }
    }
  })();
});

// Proceed to Next Round / End game
app.post('/api/rooms/:roomId/next-round', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const room = await getRoom(roomId);

  if (!room) return res.status(404).json({ error: 'Room not found' });

  if (room.currentRound >= room.totalRounds) {
    // Reveal Podium / Final Standings
    room.status = 'podium';
  } else {
    // Next Round Setup
    room.currentRound += 1;
    room.responses = {};
    room.status = 'reveal';

    const categories: Category[] = ['Ecommerce', 'Restaurant', 'Telecom', 'Airline', 'Banking', 'Hotel'];
    const cat = getRandomArrayElement(categories);
    const diffs: Difficulty[] = ['easy', 'medium', 'hard', 'nightmare'];
    const diff = getRandomArrayElement(diffs);

    let tempComplaint: Complaint | null = null;
    const ai = getGeminiClient();

    if (ai) {
      try {
        const prompt = `Generate a realistic frustrated customer complaint under 30 words. Keep it emotionally expressive. 
Category: "${cat}". Difficulty level: "${diff}".
Pick one corresponding customer archetype from IDs: karen, dad, grandpa, techbro, luxury, student, passive, panic, crypto, corporate.
Return a valid JSON outline matching:
{
  "text": "The text of the complaint",
  "category": "${cat}",
  "difficulty": "${diff}",
  "archetypeId": "archetype ID",
  "archetypeName": "The archetype name",
  "avatarEmoji": "the single symbol emoji"
}`;
        const apiRes = await generateContentWithRetryAndFallback(ai, {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const parsed = JSON.parse(apiRes.text?.trim() || '{}');
        if (parsed.text) {
          tempComplaint = {
            id: 'comp_' + Math.random().toString(36).substring(3, 8),
            text: parsed.text,
            category: parsed.category || cat,
            difficulty: parsed.difficulty || diff,
            archetypeId: parsed.archetypeId || 'karen',
            archetypeName: parsed.archetypeName || 'Frustrated Customer',
            avatarEmoji: parsed.avatarEmoji || '😤',
          };
        }
      } catch (e) {
        console.error('Failed to generate complaint config structure: ', e);
      }
    }

    if (!tempComplaint) {
      const staticComp = getRandomArrayElement(INITIAL_COMPLAINTS);
      const arch = CUSTOMER_ARCHETYPES.find(a => a.id === staticComp.archetypeId);
      tempComplaint = {
        id: 'comp_' + Math.random().toString(36).substring(3, 8),
        text: staticComp.text,
        category: staticComp.category,
        difficulty: staticComp.difficulty,
        archetypeId: staticComp.archetypeId,
        archetypeName: arch?.name || staticComp.archetypeName,
        avatarEmoji: arch?.emoji || staticComp.avatarEmoji,
      };
    }

    room.complaint = tempComplaint;
    room.timerStartedAt = Date.now() + 5000; // start countdown soon
  }

  await saveRoom(room);
  res.json(room);
});

// Force Game Restart in Lobby
app.post('/api/rooms/:roomId/reset', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const room = await getRoom(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  room.status = 'lobby';
  room.currentRound = 1;
  room.complaint = null;
  room.responses = {};
  
  // Reset all scores
  for (const pid in room.players) {
    room.players[pid].score = 0;
    room.players[pid].ready = false;
    room.players[pid].lastScoreBreakdown = null;
  }

  await saveRoom(room);
  res.json(room);
});

// Solo Mode: Generate Dynamic Complaint
app.post('/api/generate-complaint', async (req, res) => {
  const { category, difficulty } = req.body;
  const categories: Category[] = ['Ecommerce', 'Restaurant', 'Telecom', 'Airline', 'Banking', 'Hotel', 'Healthcare'];
  const cat = category || getRandomArrayElement(categories);
  const diffs: Difficulty[] = ['easy', 'medium', 'hard', 'nightmare'];
  const diff = difficulty || getRandomArrayElement(diffs);

  let tempComplaint: Complaint | null = null;
  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Generate a realistic frustrated customer complaint under 30 words. Keep it emotionally expressive. 
Department Department: "${cat}". Difficulty threat level: "${diff}".
Pick one corresponding archetype ID from: karen, dad, grandpa, techbro, luxury, student, passive, panic, crypto, corporate.
Return a valid JSON:
{
  "text": "The complaint text",
  "category": "${cat}",
  "difficulty": "${diff}",
  "archetypeId": "the ID",
  "archetypeName": "The name",
  "avatarEmoji": "the single corresponding emoji symbol"
}`;
      const apiRes = await generateContentWithRetryAndFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(apiRes.text?.trim() || '{}');
      if (parsed.text) {
        tempComplaint = {
          id: 'comp_solo_' + Math.random().toString(36).substring(3, 8),
          text: parsed.text,
          category: parsed.category || cat,
          difficulty: parsed.difficulty || diff,
          archetypeId: parsed.archetypeId || 'karen',
          archetypeName: parsed.archetypeName || 'Frustrated Customer',
          avatarEmoji: parsed.avatarEmoji || '😤',
        };
      }
    } catch (e) {
      console.error('Failed solo complaint creation: ', e);
    }
  }

  if (!tempComplaint) {
    const staticComp = getRandomArrayElement(INITIAL_COMPLAINTS);
    const arch = CUSTOMER_ARCHETYPES.find(a => a.id === staticComp.archetypeId);
    tempComplaint = {
      id: 'comp_solo_' + Math.random().toString(36).substring(3, 8),
      text: staticComp.text,
      category: staticComp.category,
      difficulty: staticComp.difficulty,
      archetypeId: staticComp.archetypeId,
      archetypeName: arch?.name || staticComp.archetypeName,
      avatarEmoji: arch?.emoji || staticComp.avatarEmoji,
    };
  }

  res.json(tempComplaint);
});

// Solo Mode: Evaluate Response
app.post('/api/evaluate-response', async (req, res) => {
  const { complaint, transcript, powerup } = req.body;
  if (!complaint) {
    return res.status(400).json({ error: 'Complaint is required' });
  }

  const ai = getGeminiClient();

  try {
    let scoreResult: ScoreBreakdown;

    if (ai && transcript && transcript.trim().length > 0) {
      const prompt = `Evaluate the user's customer service response.
Complaint Text: "${complaint.text}"
Customer Archetype: ${complaint.archetypeName} (Department: ${complaint.category})
User Answer Audio Transcript: "${transcript}"
Powerup Applied: ${powerup || 'None'}

Be strict but funny. Supply a JSON object wrapping:
{
  "score": integer (range 0 to 100),
  "empathy": integer (range 0 to 100),
  "clarity": integer (range 0 to 100),
  "professionalism": integer (range 0 to 100),
  "resolution": integer (range 0 to 100),
  "retention": integer (range 0 to 100),
  "feedback": "A concise user analysis",
  "roast": "Hilarious sarcastic roast relating to the transcript phrasing and errors.",
  "judgeBadge": "badge line, select one: '🔥 Saved that customer.', '🏆 Corporate wants your promotion.', '😬 Customer ready to throw a chair.', '💀 Customer has posted on Twitter.'"
}`;

      const apiRes = await generateContentWithRetryAndFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed: ScoreBreakdown = JSON.parse(apiRes.text?.trim() || '{}');
      
      // Powerup modifiers
      if (powerup === 'empathy_boost') {
        parsed.empathy = Math.min(100, (parsed.empathy || 75) + 8);
        parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.95 + 5));
      } else if (powerup === 'resolution_genius') {
        parsed.resolution = Math.min(100, (parsed.resolution || 75) + 10);
        parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.95 + 6));
      } else if (powerup === 'customer_whisperer') {
        parsed.retention = Math.min(100, (parsed.retention || 75) + 10);
        parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.95 + 6));
      } else if (powerup === 'fast_response') {
        parsed.professionalism = Math.min(100, (parsed.professionalism || 75) + 5);
        parsed.score = Math.min(100, Math.floor((parsed.score || 70) * 0.97 + 3));
      }

      scoreResult = parsed;
    } else {
      scoreResult = generateSimulatedEvaluation(transcript || '', complaint.text, complaint.archetypeId);
    }

    const difficultyStr = (complaint.difficulty || 'medium').toLowerCase();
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

    res.json(scoreResult);
  } catch (error) {
    console.error('Solo evaluate error: ', error);
    const scoreResult = generateSimulatedEvaluation(transcript || '', complaint.text, complaint.archetypeId);
    
    const difficultyStr = (complaint.difficulty || 'medium').toLowerCase();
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

    res.json(scoreResult);
  }
});

// Judge Demo Mode: Instantly trigger mock multiplayer responses and evaluate them!
app.post('/api/rooms/:roomId/trigger-demo-players', async (req, res) => {
  const roomId = req.params.roomId.toUpperCase();
  const room = await getRoom(roomId);

  if (!room) return res.status(404).json({ error: 'Room not found' });
  
  const mockNames = ['Alex Dev', 'Sassy Sarah', 'Zen Zoomer', 'Helpdesk Hank', 'Trainee Tom'];
  const mockAvatars = ['🐙', '🦄', '🦁', '🐼', '🦊'];

  // Add 3 mock players
  for (let i = 0; i < 3; i++) {
    const mockId = `p_mock_${i}_` + Math.random().toString(36).substring(3, 8);
    room.players[mockId] = {
      id: mockId,
      name: mockNames[i],
      avatarEmoji: mockAvatars[i],
      score: 0,
      ready: true,
      isHost: false,
    };

    // Synthesize mock responses
    const transcripts = [
      "I am so sorry to hear that. Let me look up your order number right away, and I will issue a full refund plus a 20% discount coupon for your next purchase. Please forgive us!",
      "Sir, calm down first. Your package has been delayed but there's nothing I can do except offer an apology. We aren't Amazon so we can't make miracles fly.",
      "Oh no! I completely feel you, that sounds so annoying. Let's get that fixed - I'll personally call the supervisor of logistics and resolve this within five minutes for you!"
    ];

    const powerupsChosen = ['empathy_boost', 'fast_response', 'resolution_genius'];
    
    room.responses[mockId] = {
      playerId: mockId,
      playerName: mockNames[i],
      transcript: transcripts[i],
      submitted: true,
      scoreBreakdown: null,
      loading: true,
    };

    // Calculate simulated breakdown for speed and demo stability
    const mockEval = generateSimulatedEvaluation(transcripts[i], room.complaint?.text || '', 'karen');
    
    // Apply difficulty multiplier to mock players as well
    const difficultyStr = (room.complaint?.difficulty || 'medium').toLowerCase();
    let diffMultiplier = 1.1;
    if (difficultyStr === 'easy') diffMultiplier = 1.0;
    else if (difficultyStr === 'medium') diffMultiplier = 1.1;
    else if (difficultyStr === 'hard') diffMultiplier = 1.3;
    else if (difficultyStr === 'nightmare') diffMultiplier = 1.5;

    const originalScore = mockEval.score;
    const finalScore = Math.min(100, Math.floor(originalScore * diffMultiplier));

    mockEval.originalScore = originalScore;
    mockEval.difficultyMultiplier = diffMultiplier;
    mockEval.difficultyApplied = difficultyStr;
    mockEval.score = finalScore;

    room.responses[mockId].scoreBreakdown = mockEval;
    room.responses[mockId].loading = false;
    room.players[mockId].score += mockEval.score;
    room.players[mockId].lastScoreBreakdown = mockEval;
  }

  // Check if round should move
  const totalPlayersCount = Object.keys(room.players).length;
  const submittedResponsesCount = Object.keys(room.responses).filter(pid => room.responses[pid].submitted && !room.responses[pid].loading).length;

  if (submittedResponsesCount >= totalPlayersCount) {
    room.status = 'results';
    room.resultsShownAt = Date.now();
  }

  await saveRoom(room);
  res.json(room);
});

// ---------------- VITE MIDDLEWARE SETUP ----------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server starting on port ${PORT}`);
  });
}

startServer();
