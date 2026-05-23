import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  CHATS: 'aether_gemma_chats',
  SETTINGS: 'aether_gemma_settings',
  PRESETS: 'aether_gemma_presets',
};

const isWeb = typeof window !== 'undefined' && !navigator.product;

const safeGet = async (key) => {
  try {
    if (isWeb) {
      const val = window.localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    }
    const val = await AsyncStorage.getItem(key);
    return val ? JSON.parse(val) : null;
  } catch (e) {
    console.error('StorageService error reading key:', key, e);
    return null;
  }
};

const safeSet = async (key, value) => {
  try {
    const stringified = JSON.stringify(value);
    if (isWeb) {
      window.localStorage.setItem(key, stringified);
      return true;
    }
    await AsyncStorage.setItem(key, stringified);
    return true;
  } catch (e) {
    console.error('StorageService error saving key:', key, e);
    return false;
  }
};

export const StorageService = {
  // Load all chat histories
  async getChats() {
    const chats = await safeGet(KEYS.CHATS);
    return chats || [
      {
        id: 'welcome-session',
        title: 'Welcome',
        timestamp: Date.now(),
        summary: '',
        messages: [
          {
            id: 'init-1',
            role: 'assistant',
            content: 'Hello! I am Vog, your companion for today.\n\nHow can I help you today?',
            timestamp: Date.now(),
          }
        ]
      }
    ];
  },

  // Save all chat histories
  async saveChats(chats) {
    return await safeSet(KEYS.CHATS, chats);
  },

  // Load engine settings & parameters
  async getSettings() {
    const settings = await safeGet(KEYS.SETTINGS);
    return settings || {
      temperature: 0.7,
      topP: 0.9,
      topK: 40,
      maxTokens: 768,
      systemPrompt: 'You are Vog, a warm and practical mobile AI chat companion. Reply like a normal helpful chat assistant. Keep answers simple, friendly, and easy to understand. Avoid technical engine details unless the user asks for them.',
      useMlock: true,
      nGpuLayers: 32,
      nCtx: 8192,
    };
  },

  // Save engine settings & parameters
  async saveSettings(settings) {
    return await safeSet(KEYS.SETTINGS, settings);
  },

  // Load custom templates
  async getPresets() {
    const presets = await safeGet(KEYS.PRESETS);
    return presets || [
      {
        id: 'creator',
        title: 'Write something',
        icon: 'book',
        prompt: 'Help me write this in a clear and natural style.',
        temp: 0.85
      },
      {
        id: 'coder',
        title: 'Help with code',
        icon: 'code',
        prompt: 'Help me understand or fix this code in simple steps.',
        temp: 0.3
      },
      {
        id: 'tutor',
        title: 'Explain simply',
        icon: 'school',
        prompt: 'Explain this in a simple way with an example.',
        temp: 0.6
      }
    ];
  },

  // Save custom templates
  async savePresets(presets) {
    return await safeSet(KEYS.PRESETS, presets);
  }
};

export default StorageService;
