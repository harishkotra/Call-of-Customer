import { CustomerArchetype, Powerup, Category, Complaint } from './types.ts';

export const CUSTOMER_ARCHETYPES: CustomerArchetype[] = [
  {
    id: 'karen',
    name: 'Karen Queen',
    role: 'Demands the manager immediately',
    emoji: '👑',
    avatarBg: 'bg-red-100 border-red-300 text-red-800',
    description: 'Extremely critical, speaks in ALL CAPS, and records your interaction for TikTok.'
  },
  {
    id: 'dad',
    name: 'Angry Dad',
    role: 'Threatens legal action & bad reviews',
    emoji: '😤',
    avatarBg: 'bg-orange-100 border-orange-300 text-orange-800',
    description: 'Sighs loudly and brings up "principles". Uses old-school corporate jargon.'
  },
  {
    id: 'grandpa',
    name: 'Confused Grandpa',
    role: 'Has no idea how of any technology works',
    emoji: '👴',
    avatarBg: 'bg-yellow-100 border-yellow-300 text-yellow-800',
    description: 'Lost, holds the phone 2 inches from his face, and thinks you are his grandson.'
  },
  {
    id: 'techbro',
    name: 'Tech Bro',
    role: 'Asks if you can "optimize" his refund',
    emoji: '💻',
    avatarBg: 'bg-blue-100 border-blue-300 text-blue-800',
    description: 'Speaks in buzzwords (synergize, AI-first) and compares your service to Tesla.'
  },
  {
    id: 'luxury',
    name: 'Luxury Customer',
    role: 'Spent $10k and expects absolute royalty',
    emoji: '💎',
    avatarBg: 'bg-purple-100 border-purple-300 text-purple-800',
    description: 'Very cold, soft-spoken but lethal. Refers to everything as "unacceptable".'
  },
  {
    id: 'student',
    name: 'College Student',
    role: 'Panicking beyond absolute belief',
    emoji: '🎓',
    avatarBg: 'bg-green-100 border-green-300 text-green-800',
    description: 'Stressed about finals, has $3 in bank, but ordered an expensive study book.'
  },
  {
    id: 'passive',
    name: 'Passive Pamela',
    role: 'Sighs constantly & types sarcastic lines',
    emoji: '🙄',
    avatarBg: 'bg-indigo-100 border-indigo-300 text-indigo-800',
    description: 'Extremely dry, sighs heavily with every line, and drops sarcastic remarks like "Fine, if you say so."'
  },
  {
    id: 'panic',
    name: 'Panic Pete',
    role: 'Hyperventilating over some ordered items',
    emoji: '🛒',
    avatarBg: 'bg-emerald-100 border-emerald-300 text-emerald-800',
    description: 'Ordered 40 wrong-sized items in a panic, and is convinced his wife is going to leave him.'
  },
  {
    id: 'crypto',
    name: 'Crypto Hypebeast',
    role: 'Wants refund directly in Dogecoin',
    emoji: '🪙',
    avatarBg: 'bg-amber-100 border-amber-300 text-amber-800',
    description: 'Asks if customer support apologies can be minted as custom ERC-721 NFTs on-chain.'
  },
  {
    id: 'corporate',
    name: 'Synergy Sam',
    role: 'Uses buzzwords to challenge enterprise stacks',
    emoji: '💼',
    avatarBg: 'bg-teal-100 border-teal-350 text-teal-850',
    description: 'Uses buzzword salads, demands high priority enterprise SLAs, and threatens to schedule an all-hands call with your CEO.'
  }
];

export const POWERUPS: Powerup[] = [
  {
    id: 'empathy_boost',
    name: 'Empathy Boost',
    description: 'Softens the customer with extreme sympathy. Adds +8 to Empathy score.',
    emoji: '❤️',
    color: 'bg-rose-500 text-white'
  },
  {
    id: 'fast_response',
    name: 'Fast Response',
    description: 'Rewards speed and immediate solutions. Adds +5 to professionalism and response speed.',
    emoji: '⚡',
    color: 'bg-amber-500 text-white'
  },
  {
    id: 'resolution_genius',
    name: 'Resolution Genius',
    description: 'Provides a highly structured compromise. Adds +10 to Resolution score.',
    emoji: '🧠',
    color: 'bg-cyan-500 text-white'
  },
  {
    id: 'customer_whisperer',
    name: 'Customer Whisperer',
    description: 'Bridges deep psychological alignment. Adds +10 to Customer Retention outcome.',
    emoji: '🎯',
    color: 'bg-indigo-500 text-white'
  }
];

export const CATEGORIES: Category[] = [
  'Airline',
  'Restaurant',
  'Telecom',
  'Banking',
  'Ecommerce',
  'Healthcare',
  'Hotel',
  'Retail'
];

export const AVATAR_EMOJIS_LIST = [
  '🦊', '🦁', '🐸', '🐼', '🐨', '🐙', '🦖', '🦄', '🐝', '🐧', '🦉', '🐔',
  '🥑', '🌮', '🚀', '🔮', '🎮', '💡', '🎵', '⚽', '🥋', '🛹', '🍿', '⚡'
];

export const INITIAL_COMPLAINTS: Omit<Complaint, 'id'>[] = [
  {
    text: "My order was supposed to be delivered yesterday and it never showed up! This was a birthday gift, you've ruined my child's party!",
    category: 'Ecommerce',
    difficulty: 'hard',
    archetypeId: 'karen',
    archetypeName: 'Karen Queen',
    avatarEmoji: '👑'
  },
  {
    text: "Your server spilled hot soup all over my trousers! He didn't even apologize properly, just walked away. I want to speak to the owner right now!",
    category: 'Restaurant',
    difficulty: 'nightmare',
    archetypeId: 'karen',
    archetypeName: 'Karen Queen',
    avatarEmoji: '👑'
  },
  {
    text: "I was charged twice for the monthly subscription, and now my card is showing overdrawn fees. Fix this in the next minute or my representative is calling you.",
    category: 'Banking',
    difficulty: 'hard',
    archetypeId: 'dad',
    archetypeName: 'Angry Dad',
    avatarEmoji: '😤'
  },
  {
    text: "No internet for three entire days. I missed two critical corporate meetings and had to work from a parking lot. Your billing department still had the nerve to charge me full price!",
    category: 'Telecom',
    difficulty: 'nightmare',
    archetypeId: 'dad',
    archetypeName: 'Angry Dad',
    avatarEmoji: '😤'
  },
  {
    text: "Excuse me, dear, where is my package? The little blue screen says 'delivered' but there is nothing on the porch except a neighborhood cat. Can you tell me what to press?",
    category: 'Ecommerce',
    difficulty: 'easy',
    archetypeId: 'grandpa',
    archetypeName: 'Confused Grandpa',
    avatarEmoji: '👴'
  },
  {
    text: "I've been on hold for two hours just trying to schedule a simple checkup. The music was playing on loop and then the line just went dead! Do you guys actually have doctors?",
    category: 'Healthcare',
    difficulty: 'medium',
    archetypeId: 'grandpa',
    archetypeName: 'Confused Grandpa',
    avatarEmoji: '👴'
  },
  {
    text: "Bro, the room smells strange. I paid $400 for a luxury experience and the WiFi speed is literally 5 Mbps. How am I supposed to trade crypto here?",
    category: 'Hotel',
    difficulty: 'medium',
    archetypeId: 'techbro',
    archetypeName: 'Tech Bro',
    avatarEmoji: '💻'
  },
  {
    text: "Excuse me, I paid for a first-class seat to London, but the cabin heat was completely broken and the stewardess told me to just purchase a blanket. This is a joke, right?",
    category: 'Airline',
    difficulty: 'hard',
    archetypeId: 'luxury',
    archetypeName: 'Luxury Customer',
    avatarEmoji: '💎'
  },
  {
    text: "I literally spent my entire meal money for the week on your textbooks, and they arrived soaking wet in plastic. I can't study for my final tomorrow! Please, please help me.",
    category: 'Ecommerce',
    difficulty: 'easy',
    archetypeId: 'student',
    archetypeName: 'College Student',
    avatarEmoji: '🎓'
  }
];
