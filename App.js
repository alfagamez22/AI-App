import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ChatWindow from './src/components/ChatWindow';
import ModelDownloader from './src/components/ModelDownloader';
import ParameterDrawer from './src/components/ParameterDrawer';
import StorageService from './src/services/StorageService';
import LlamaService from './src/services/LlamaService';
import theme from './src/theme';

const LOGO_SOURCE = require('./src/public/favicon_io/android-chrome-192x192.png');

const CONTEXT_WINDOW_TOKENS = 8192;
const RESERVED_RESPONSE_TOKENS = 768;
const ESTIMATED_CHARS_PER_TOKEN = 4;
const CONTEXT_LIMIT_CHARS = (CONTEXT_WINDOW_TOKENS - RESERVED_RESPONSE_TOKENS) * ESTIMATED_CHARS_PER_TOKEN;

const DEFAULT_SYSTEM_PROMPT =
  'You are Vog, a warm and practical mobile AI chat companion. Reply like a normal helpful chat assistant. Keep answers simple, friendly, and easy to understand. Avoid technical engine details unless the user asks for them.';

const estimateMessageChars = (message) => {
  const role = message.role || 'user';
  const content = message.content || '';
  return role.length + content.length + 12;
};

const buildCompactSummary = (messages, previousSummary = '') => {
  const points = messages
    .filter((message) => message.content?.trim())
    .slice(-18)
    .map((message) => {
      const speaker = message.role === 'assistant' ? 'Vog' : 'User';
      return `${speaker}: ${message.content.replace(/\s+/g, ' ').trim().slice(0, 220)}`;
    });

  const base = previousSummary
    ? `Previous conversation summary: ${previousSummary}`
    : 'Earlier conversation summary:';

  return `${base}\n${points.join('\n')}`.slice(-6000);
};

const compactMessagesForContext = (messages, existingSummary = '') => {
  const totalChars = messages.reduce((sum, message) => sum + estimateMessageChars(message), 0);

  if (totalChars <= CONTEXT_LIMIT_CHARS) {
    return {
      messagesForModel: messages,
      summary: existingSummary,
      compacted: false,
    };
  }

  const latestMessages = [];
  let latestChars = 0;
  const latestBudget = Math.floor(CONTEXT_LIMIT_CHARS * 0.55);

  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    const size = estimateMessageChars(message);
    if (latestChars + size > latestBudget && latestMessages.length >= 4) break;
    latestMessages.unshift(message);
    latestChars += size;
  }

  const olderMessages = messages.slice(0, Math.max(messages.length - latestMessages.length, 0));
  const summary = buildCompactSummary(olderMessages, existingSummary);

  return {
    messagesForModel: [
      {
        id: `summary-${Date.now()}`,
        role: 'system',
        content: `Use this compacted conversation summary as memory for the chat:\n${summary}`,
      },
      ...latestMessages,
    ],
    summary,
    compacted: true,
  };
};

const isOldTechnicalText = (text = '') => {
  const normalized = text.toLowerCase();
  return (
    normalized.includes('vog node online') ||
    normalized.includes('gemma local session') ||
    normalized.includes('shards mounted') ||
    normalized.includes('monochrome pipeline') ||
    normalized.includes('generating vog companion local inference') ||
    normalized.includes('qwen3-0.6b mlc compiles')
  );
};

const normalizeStoredChats = (storedChats = []) =>
  storedChats.map((chat, chatIndex) => ({
    ...chat,
    title:
      chat.title === 'VOG COMPANION INIT' || chat.title?.startsWith('Session #')
        ? chatIndex === 0
          ? 'Welcome'
          : 'New chat'
        : chat.title,
    summary: chat.summary || '',
    messages: (chat.messages || []).map((message, messageIndex) => {
      if (message.role === 'assistant' && (messageIndex === 0 || isOldTechnicalText(message.content))) {
        return {
          ...message,
          content: 'Hello! I am Vog, your companion for today.\n\nHow can I help you today?',
          metrics: undefined,
        };
      }
      return message;
    }),
  }));

const normalizeStoredSettings = (storedSettings = {}) => {
  const prompt = storedSettings.systemPrompt || '';
  const shouldResetPrompt =
    !prompt ||
    prompt.toLowerCase().includes('monospace') ||
    prompt.toLowerCase().includes('gemma') ||
    prompt.toLowerCase().includes('shard');

  return {
    ...storedSettings,
    systemPrompt: shouldResetPrompt ? DEFAULT_SYSTEM_PROMPT : prompt,
    maxTokens: storedSettings.maxTokens || RESERVED_RESPONSE_TOKENS,
    nCtx: CONTEXT_WINDOW_TOKENS,
  };
};

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isParamDrawerOpen, setIsParamDrawerOpen] = useState(false);

  const [modelStatus, setModelStatus] = useState('not_downloaded');
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStats, setDownloadStats] = useState({ speed: 0, eta: 0, downloadedBytes: 0, totalBytes: 0 });
  const [loadProgress, setLoadProgress] = useState(0);
  const [engineParams, setEngineParams] = useState({
    temperature: 0.7,
    topP: 0.9,
    topK: 40,
    maxTokens: RESERVED_RESPONSE_TOKENS,
    systemPrompt: DEFAULT_SYSTEM_PROMPT,
    useMlock: true,
    nGpuLayers: 32,
    nCtx: CONTEXT_WINDOW_TOKENS,
  });

  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState('');
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastCompactionNotice, setLastCompactionNotice] = useState('');

  useEffect(() => {
    const initApp = async () => {
      const storedChats = normalizeStoredChats(await StorageService.getChats());
      setChats(storedChats);
      setCurrentChatId(storedChats[0]?.id || '');

      const storedSettings = normalizeStoredSettings(await StorageService.getSettings());
      setEngineParams(storedSettings);

      const exists = await LlamaService.checkModelExists();
      if (exists || LlamaService.isSimulation) {
        setModelStatus('ready');
        setTimeout(async () => {
          setLoadProgress(0);
          setModelStatus('loading');
          const success = await LlamaService.initModel(
            { ...storedSettings, nCtx: CONTEXT_WINDOW_TOKENS },
            setLoadProgress
          );
          setModelStatus(success ? 'loaded' : 'ready');
        }, 300);
      } else {
        setModelStatus('not_downloaded');
      }
    };

    initApp();
  }, []);

  useEffect(() => {
    StorageService.saveSettings({
      ...engineParams,
      systemPrompt: engineParams.systemPrompt || DEFAULT_SYSTEM_PROMPT,
      nCtx: CONTEXT_WINDOW_TOKENS,
    });
  }, [engineParams]);

  useEffect(() => {
    if (chats.length > 0) {
      StorageService.saveChats(chats);
    }
  }, [chats]);

  const activeChatData = useMemo(
    () => chats.find((chat) => chat.id === currentChatId) || chats[0],
    [chats, currentChatId]
  );

  const statusLabel = useMemo(() => {
    switch (modelStatus) {
      case 'loaded':
        return 'Ready';
      case 'loading':
        return `Starting ${loadProgress || 0}%`;
      case 'downloading':
        return `Downloading ${downloadProgress.toFixed(0)}%`;
      case 'ready':
        return 'Tap to load';
      default:
        return 'Model needed';
    }
  }, [downloadProgress, loadProgress, modelStatus]);

  const handleStartDownload = async () => {
    setDownloadProgress(0);
    setModelStatus('downloading');

    const success = await LlamaService.downloadModel((progressData) => {
      setDownloadProgress(progressData.progress);
      setDownloadStats(progressData);
    });

    setModelStatus(success ? 'ready' : 'not_downloaded');
    if (!success) Alert.alert('Download stopped', 'Please check your connection and try again.');
  };

  const handleCancelDownload = async () => {
    await LlamaService.cancelDownload();
    setModelStatus('not_downloaded');
  };

  const handleLoadModel = async () => {
    setLoadProgress(0);
    setModelStatus('loading');
    const success = await LlamaService.initModel({ ...engineParams, nCtx: CONTEXT_WINDOW_TOKENS }, setLoadProgress);
    setModelStatus(success ? 'loaded' : 'ready');
    if (!success) Alert.alert('Model could not start', 'Please free some memory and try again.');
    return success;
  };

  const handleUnloadModel = async () => {
    await LlamaService.releaseModel();
    setModelStatus('ready');
  };

  const handleCreateNewChat = () => {
    const newId = `chat-${Date.now()}`;
    const newChat = {
      id: newId,
      title: 'New chat',
      timestamp: Date.now(),
      summary: '',
      messages: [
        {
          id: `init-${Date.now()}`,
          role: 'assistant',
          content: 'Hello! I am Vog, your companion for today.\n\nHow can I help you today?',
          timestamp: Date.now(),
        },
      ],
    };

    setChats([newChat, ...chats]);
    setCurrentChatId(newId);
    setIsSidebarOpen(false);
  };

  const handleDeleteChat = (id) => {
    if (chats.length <= 1) {
      Alert.alert('Keep one chat', 'Start a new chat before deleting this one.');
      return;
    }
    const filtered = chats.filter((chat) => chat.id !== id);
    setChats(filtered);
    if (currentChatId === id) setCurrentChatId(filtered[0].id);
  };

  const updateChat = (chatId, updater) => {
    setChats((prevChats) =>
      prevChats.map((chat) => (chat.id === chatId ? updater(chat) : chat))
    );
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isGenerating || !activeChatData) return;

    if (modelStatus !== 'loaded') {
      const loaded = await handleLoadModel();
      if (!loaded) return;
    }

    const chatId = activeChatData.id;
    const userMessageText = inputText.trim();
    const userMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: userMessageText,
      timestamp: Date.now(),
    };
    const aiMessageId = `ai-${Date.now()}`;
    const aiMessage = {
      id: aiMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    setInputText('');
    setIsGenerating(true);
    setLastCompactionNotice('');

    const chatWithUserMessage = {
      ...activeChatData,
      title: activeChatData.title === 'New chat' ? userMessageText.slice(0, 36) : activeChatData.title,
      timestamp: Date.now(),
      messages: [...activeChatData.messages, userMessage],
    };

    const { messagesForModel, summary, compacted } = compactMessagesForContext(
      chatWithUserMessage.messages,
      chatWithUserMessage.summary
    );

    if (compacted) {
      setLastCompactionNotice('Vog compacted older messages so this chat can keep going.');
    }

    setChats((prevChats) =>
      prevChats.map((chat) =>
        chat.id === chatId
          ? {
              ...chatWithUserMessage,
              summary,
              messages: [...chatWithUserMessage.messages, aiMessage],
            }
          : chat
      )
    );

    try {
      let accumulatedResponse = '';
      await LlamaService.streamChatCompletion(
        [
          {
            role: 'system',
            content: engineParams.systemPrompt || DEFAULT_SYSTEM_PROMPT,
          },
          ...messagesForModel.map(({ role, content }) => ({ role, content })),
        ],
        { ...engineParams, nCtx: CONTEXT_WINDOW_TOKENS, maxTokens: RESERVED_RESPONSE_TOKENS },
        (token) => {
          accumulatedResponse += token;
          updateChat(chatId, (chat) => ({
            ...chat,
            messages: chat.messages.map((message) =>
              message.id === aiMessageId ? { ...message, content: accumulatedResponse } : message
            ),
          }));
        },
        () => {}
      );
    } catch (error) {
      console.error(error);
      updateChat(chatId, (chat) => ({
        ...chat,
        messages: chat.messages.map((message) =>
          message.id === aiMessageId
            ? { ...message, content: 'Sorry, I had trouble answering that. Please try again.' }
            : message
        ),
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCancelGeneration = () => {
    setIsGenerating(false);
  };

  return (
    <SafeAreaView style={styles.appContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => setIsSidebarOpen(true)}>
          <Text style={styles.iconButtonText}>+</Text>
        </TouchableOpacity>

        <View style={styles.brand}>
          <Image source={LOGO_SOURCE} style={styles.logo} />
          <View>
            <Text style={styles.brandTitle}>Vog</Text>
            <Text style={styles.brandSubtitle}>{statusLabel}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.iconButton} onPress={() => setIsParamDrawerOpen(true)}>
          <Text style={styles.iconButtonText}>...</Text>
        </TouchableOpacity>
      </View>

      {lastCompactionNotice ? (
        <View style={styles.compactionNotice}>
          <Text style={styles.compactionText}>{lastCompactionNotice}</Text>
        </View>
      ) : null}

      <ChatWindow
        messages={activeChatData?.messages || []}
        inputText={inputText}
        setInputText={setInputText}
        onSendMessage={handleSendMessage}
        onCancelGeneration={handleCancelGeneration}
        isGenerating={isGenerating}
        placeholder="Message Vog"
        assistantLogo={LOGO_SOURCE}
      />

      {isParamDrawerOpen && (
        <View style={styles.drawerOverlay}>
          <TouchableOpacity style={styles.drawerBackdrop} activeOpacity={1} onPress={() => setIsParamDrawerOpen(false)} />
          <ParameterDrawer
            params={engineParams}
            setParams={(updater) =>
              setEngineParams((prev) => {
                const nextParams = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
                return {
                  ...nextParams,
                  nCtx: CONTEXT_WINDOW_TOKENS,
                };
              })
            }
            isOpen={isParamDrawerOpen}
            onToggle={() => setIsParamDrawerOpen(false)}
          />
        </View>
      )}

      {isSidebarOpen && (
        <View style={styles.sidebarOverlay}>
          <TouchableOpacity style={styles.sidebarBackdrop} activeOpacity={1} onPress={() => setIsSidebarOpen(false)} />
          <View style={styles.sidebarContent}>
            <View style={styles.sidebarHeader}>
              <Image source={LOGO_SOURCE} style={styles.sidebarLogo} />
              <View>
                <Text style={styles.sidebarTitle}>Chats</Text>
                <Text style={styles.sidebarSubtitle}>8k context with auto compacting</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.newChatBtn} onPress={handleCreateNewChat}>
              <Text style={styles.newChatBtnText}>New chat</Text>
            </TouchableOpacity>

            <ScrollView style={styles.sessionsScroll}>
              {chats.map((chat) => (
                <View key={chat.id} style={[styles.sessionItem, currentChatId === chat.id && styles.sessionItemActive]}>
                  <TouchableOpacity
                    style={styles.sessionTextWrap}
                    onPress={() => {
                      setCurrentChatId(chat.id);
                      setIsSidebarOpen(false);
                    }}
                  >
                    <Text style={styles.sessionText} numberOfLines={1}>
                      {chat.title}
                    </Text>
                    <Text style={styles.sessionDate} numberOfLines={1}>
                      {new Date(chat.timestamp).toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeleteChat(chat.id)}>
                    <Text style={styles.deleteSessionText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <ModelDownloader
              status={modelStatus}
              progress={downloadProgress}
              downloadStats={downloadStats}
              onStartDownload={handleStartDownload}
              onCancelDownload={handleCancelDownload}
              onLoadModel={handleLoadModel}
              onUnloadModel={handleUnloadModel}
              loadProgress={loadProgress}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: '#F7F7F8',
  },
  header: {
    height: 64,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#ECECF1',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F1F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonText: {
    color: '#1F2328',
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 22,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10,
  },
  brandTitle: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '800',
  },
  brandSubtitle: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 1,
  },
  compactionNotice: {
    backgroundColor: '#EEF2FF',
    borderBottomWidth: 1,
    borderColor: '#DDE3FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  compactionText: {
    color: '#3F4B8F',
    fontSize: 13,
    textAlign: 'center',
  },
  drawerOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 30,
    justifyContent: 'flex-end',
  },
  drawerBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(17, 24, 39, 0.32)',
  },
  sidebarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
  },
  sidebarBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(17, 24, 39, 0.35)',
  },
  sidebarContent: {
    width: '86%',
    maxWidth: 360,
    height: '100%',
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 18 : 14,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  sidebarLogo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 12,
  },
  sidebarTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  sidebarSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  newChatBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  newChatBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  sessionsScroll: {
    flex: 1,
  },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  sessionItemActive: {
    backgroundColor: '#F1F5F9',
  },
  sessionTextWrap: {
    flex: 1,
    marginRight: 10,
  },
  sessionText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '600',
  },
  sessionDate: {
    color: '#8A8F98',
    fontSize: 12,
    marginTop: 2,
  },
  deleteSessionText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '700',
  },
});
