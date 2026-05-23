import React, { useEffect, useRef } from 'react';
import {
  Clipboard,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const renderMarkdown = (text, onCopyCode) => {
  if (!text) return null;

  const parts = text.split(/(```[\s\S]*?```)/g);

  return parts.map((part, index) => {
    if (part.startsWith('```')) {
      const match = part.match(/```(\w*)\n([\s\S]*?)```/);
      const language = match?.[1] || 'code';
      const codeContent = match?.[2] || part.slice(3, -3);

      return (
        <View key={`code-${index}`} style={styles.codeBlockContainer}>
          <View style={styles.codeHeader}>
            <Text style={styles.codeLanguage}>{language}</Text>
            <TouchableOpacity style={styles.copyBtn} onPress={() => onCopyCode(codeContent)}>
              <Text style={styles.copyBtnText}>Copy</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.codeScroll}>
            <Text style={styles.codeText}>{codeContent.trim()}</Text>
          </ScrollView>
        </View>
      );
    }

    const inlineParts = part.split(/(\*\*.*?\*\*|`.*?`)/g);

    return (
      <Text key={`text-${index}`} style={styles.bubbleTextParagraph}>
        {inlineParts.map((subPart, subIndex) => {
          if (subPart.startsWith('**') && subPart.endsWith('**')) {
            return (
              <Text key={`bold-${subIndex}`} style={styles.boldText}>
                {subPart.slice(2, -2)}
              </Text>
            );
          }
          if (subPart.startsWith('`') && subPart.endsWith('`')) {
            return (
              <Text key={`inline-code-${subIndex}`} style={styles.inlineCode}>
                {subPart.slice(1, -1)}
              </Text>
            );
          }
          return subPart;
        })}
      </Text>
    );
  });
};

export const ChatWindow = ({
  messages = [],
  inputText = '',
  setInputText,
  onSendMessage,
  onCancelGeneration,
  isGenerating = false,
  placeholder = 'Message Vog',
  assistantLogo,
}) => {
  const scrollViewRef = useRef();

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 60);
  }, [messages, isGenerating]);

  const handleCopyCode = (code) => {
    Clipboard.setString(code);
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => {
          const isAI = msg.role === 'assistant';

          return (
            <View key={msg.id} style={[styles.messageRow, isAI ? styles.rowAI : styles.rowUser]}>
              {isAI ? (
                <View style={styles.avatarAI}>
                  {assistantLogo ? (
                    <Image source={assistantLogo} style={styles.avatarImage} />
                  ) : (
                    <Text style={styles.avatarLetter}>V</Text>
                  )}
                </View>
              ) : null}

              <View style={[styles.bubble, isAI ? styles.bubbleAI : styles.bubbleUser]}>
                {isAI ? (
                  renderMarkdown(msg.content, handleCopyCode)
                ) : (
                  <Text style={styles.userMessageText}>{msg.content}</Text>
                )}
              </View>
            </View>
          );
        })}

        {isGenerating ? (
          <View style={[styles.messageRow, styles.rowAI]}>
            <View style={styles.avatarAI}>
              {assistantLogo ? <Image source={assistantLogo} style={styles.avatarImage} /> : <Text style={styles.avatarLetter}>V</Text>}
            </View>
            <View style={[styles.bubble, styles.bubbleAI, styles.typingBubble]}>
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder={placeholder}
          placeholderTextColor="#8A8F98"
          value={inputText}
          onChangeText={setInputText}
          editable={!isGenerating}
          multiline
          textAlignVertical="center"
        />

        {isGenerating ? (
          <TouchableOpacity style={styles.stopButton} onPress={onCancelGeneration}>
            <View style={styles.stopIcon} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.sendButton, inputText.trim().length > 0 ? styles.sendActive : styles.sendDisabled]}
            onPress={onSendMessage}
            disabled={inputText.trim().length === 0}
          >
            <Text style={styles.sendIconText}>Send</Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 18,
    paddingBottom: 24,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 6,
  },
  rowAI: {
    alignSelf: 'stretch',
    justifyContent: 'flex-start',
  },
  rowUser: {
    alignSelf: 'stretch',
    justifyContent: 'flex-end',
  },
  avatarAI: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 30,
    height: 30,
  },
  avatarLetter: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '800',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  bubbleAI: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: '#ECECF1',
  },
  bubbleUser: {
    backgroundColor: '#111827',
    borderBottomRightRadius: 6,
  },
  userMessageText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
  },
  bubbleTextParagraph: {
    color: '#1F2328',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 3,
  },
  boldText: {
    fontWeight: '800',
    color: '#111827',
  },
  inlineCode: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    backgroundColor: '#F1F5F9',
    borderRadius: 5,
    paddingHorizontal: 4,
    color: '#111827',
    fontSize: 14,
  },
  codeBlockContainer: {
    backgroundColor: '#111827',
    borderRadius: 12,
    marginVertical: 8,
    overflow: 'hidden',
  },
  codeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  codeLanguage: {
    fontSize: 12,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  copyBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#334155',
  },
  copyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  codeScroll: {
    padding: 12,
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#F8FAFC',
    fontSize: 13,
    lineHeight: 18,
  },
  typingBubble: {
    flexDirection: 'row',
    width: 72,
    justifyContent: 'space-around',
    paddingVertical: 14,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#9CA3AF',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#ECECF1',
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: Platform.OS === 'ios' ? 18 : 10,
  },
  inputField: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: '#F7F7F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 11,
    color: '#111827',
    fontSize: 16,
    marginRight: 8,
  },
  sendButton: {
    minWidth: 58,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  sendActive: {
    backgroundColor: '#111827',
  },
  sendDisabled: {
    backgroundColor: '#D1D5DB',
  },
  sendIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  stopButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopIcon: {
    width: 13,
    height: 13,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
});

export default ChatWindow;
