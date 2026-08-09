import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Volume2,
  Mic,
  MicOff,
  BookOpen,
  RotateCcw,
  Bot,
  User,
  CheckCircle2,
  Loader2,
  Award,
  Trash2,
  BookmarkCheck,
  Bookmark,
  Check,
  FolderOpen
} from 'lucide-react';
import { ChatMessage, VocabularyWord } from '../types';
import { speakText, extractEnglishChunks } from '../utils/speech';
import { GLOBAL_SUCCESS_UNITS } from '../data/unitsData';

interface ChatTeacherProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isLoading: boolean;
  selectedUnitId: number;
  setSelectedUnitId: (unitId: number) => void;
  learnedWordIds: Set<string>;
  onToggleLearnedWord: (wordId: string) => void;
  onSelectPracticeWord?: (word: VocabularyWord) => void;
  onDeleteLastLesson: () => void;
  onDeleteSingleMessage: (messageId: string) => void;
  onClearAllChat: () => void;
}

export const ChatTeacher: React.FC<ChatTeacherProps> = ({
  messages,
  onSendMessage,
  isLoading,
  selectedUnitId,
  setSelectedUnitId,
  learnedWordIds,
  onToggleLearnedWord,
  onSelectPracticeWord,
  onDeleteLastLesson,
  onDeleteSingleMessage,
  onClearAllChat,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const text = inputText;
    setInputText('');
    onSendMessage(text);
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return;
    onSendMessage(prompt);
  };

  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Trình duyệt của em không hỗ trợ nhận diện giọng nói. Em có thể gõ văn bản nhé!');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[500px] max-w-5xl mx-auto bg-slate-50/50 rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Unit Quick Selector & Delete Lesson Toolbar */}
      <div className="bg-white px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 shrink-0 text-xs font-bold text-slate-700">
          <BookOpen className="w-4 h-4 text-emerald-600" />
          <span>Chọn Unit:</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {GLOBAL_SUCCESS_UNITS.map((unit) => (
            <button
              key={unit.id}
              onClick={() => {
                setSelectedUnitId(unit.id);
                handleQuickPrompt(`Học từ vựng Unit ${unit.id}: ${unit.title}`);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedUnitId === unit.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700'
              }`}
            >
              Unit {unit.id}
            </button>
          ))}
        </div>

        {/* Delete Lesson & Reset Chat Buttons */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <button
            onClick={onDeleteLastLesson}
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
            title="Xóa bài học thầy/cô vừa dạy"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Xóa bài vừa dạy</span>
          </button>
          <button
            onClick={onClearAllChat}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
            title="Làm mới cuộc trò chuyện"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Chat Messages Scroll Container */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((msg) => {
          const isTeacher = msg.sender === 'teacher';
          const englishPhrases = isTeacher ? extractEnglishChunks(msg.text) : [];
          const msgUnitId = msg.unitId || selectedUnitId;
          const currentUnitVocab =
            msg.vocabCardData && msg.vocabCardData.length > 0
              ? msg.vocabCardData
              : msg.id !== 'msg_init' &&
                (msg.text.includes('🌸') ||
                  msg.text.includes('1.') ||
                  msg.text.includes('3 từ vựng') ||
                  msg.text.includes('Unit'))
              ? GLOBAL_SUCCESS_UNITS.find((u) => u.id === msgUnitId)?.vocabulary.slice(0, 3) || []
              : [];

          return (
            <div
              key={msg.id}
              className={`flex gap-3 sm:gap-4 ${
                isTeacher ? 'items-start' : 'items-start flex-row-reverse'
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 shadow-xs ${
                  isTeacher
                    ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white'
                    : 'bg-slate-800 text-white'
                }`}
              >
                {isTeacher ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>

              {/* Message Content Bubble */}
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 sm:p-5 shadow-xs transition-all ${
                  isTeacher
                    ? 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs'
                    : 'bg-emerald-600 text-white rounded-tr-xs'
                }`}
              >
                {/* Header info in bubble */}
                <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100/80">
                  <span
                    className={`text-xs font-bold ${
                      isTeacher ? 'text-emerald-700' : 'text-emerald-100'
                    }`}
                  >
                    {isTeacher ? 'Cô/Thầy Giáo Tiếng Anh 10' : 'Học sinh'}
                  </span>

                  {isTeacher && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => speakText(msg.text)}
                        className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        title="Đọc toàn bộ bài học"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Đọc bài</span>
                      </button>

                      {msg.id !== 'msg_init' && (
                        <button
                          onClick={() => onDeleteSingleMessage(msg.id)}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                          title="Xóa đoạn bài học này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Xóa bài này</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Body Text / Formatted Markdown */}
                <div
                  className={`text-sm leading-relaxed whitespace-pre-wrap font-sans ${
                    isTeacher ? 'text-slate-800' : 'text-white font-medium'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Audio quick play chips for extracted English phrases */}
                {isTeacher && englishPhrases.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-400 mr-1 flex items-center gap-1">
                      <Volume2 className="w-3 h-3 text-emerald-600" /> Nghe riêng từ/câu:
                    </span>
                    {englishPhrases.map((phrase, idx) => (
                      <button
                        key={idx}
                        onClick={() => speakText(phrase)}
                        className="px-2 py-1 bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 rounded-md text-[11px] font-medium transition-colors cursor-pointer border border-slate-200/60"
                      >
                        🔊 {phrase}
                      </button>
                    ))}
                  </div>
                )}

                {/* 3 VOCABULARY CARDS DISPLAY IN TEACHER LESSON MESSAGES */}
                {isTeacher && msg.id !== 'msg_init' && currentUnitVocab.length > 0 && (
                  <div className="mt-4 pt-4 border-t-2 border-emerald-100/80">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        <span>3 THẺ TỪ VỰNG TRỌNG TÂM (UNIT {msgUnitId})</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium italic">
                        Đánh dấu để lưu vào Kho đã học
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {currentUnitVocab.map((vocab, index) => {
                        const isLearned = learnedWordIds.has(vocab.id);
                        return (
                          <div
                            key={vocab.id}
                            className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${
                              isLearned
                                ? 'bg-emerald-50/90 border-emerald-400 shadow-xs ring-2 ring-emerald-400/30'
                                : 'bg-slate-50/90 border-slate-200/90 hover:border-emerald-300'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="px-2 py-0.5 bg-emerald-600 text-white font-bold text-[10px] rounded-md shadow-2xs">
                                  Thẻ {index + 1}/3
                                </span>
                                <span className="text-[10px] font-bold text-slate-600 px-2 py-0.5 bg-white border border-slate-200 rounded-md">
                                  {vocab.partOfSpeech}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-1 mt-1">
                                <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
                                  {vocab.word}
                                </h4>
                                <button
                                  onClick={() => speakText(vocab.word)}
                                  className="p-1 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                                  title="Nghe phát âm chuẩn"
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                              </div>

                              <p className="text-xs font-mono text-emerald-700 font-medium mb-2">{vocab.ipa}</p>

                              <div className="p-2 bg-white rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 mb-2 shadow-2xs">
                                {vocab.meaning}
                              </div>

                              <div className="text-[11px] text-slate-700 mb-1 space-y-0.5">
                                <p className="font-medium text-slate-800">"{vocab.exampleEn}"</p>
                                <p className="text-slate-500 italic">↳ {vocab.exampleVi}</p>
                              </div>

                              {vocab.collocationOrFamily && (
                                <div className="mt-2 text-[10px] font-bold text-emerald-900 bg-emerald-100/80 p-1.5 rounded-lg border border-emerald-200/60 mb-2 truncate">
                                  ✨ {vocab.collocationOrFamily}
                                </div>
                              )}
                            </div>

                            <button
                              onClick={() => onToggleLearnedWord(vocab.id)}
                              className={`mt-2 w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 group/btn ${
                                isLearned
                                  ? 'bg-emerald-600 hover:bg-rose-600 text-white shadow-xs'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300/80 shadow-2xs'
                              }`}
                              title={isLearned ? 'Nhấp để xóa từ vựng này khỏi kho từ vựng' : 'Nhấp để lưu vào kho từ vựng vĩnh viễn'}
                            >
                              {isLearned ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4 group-hover/btn:hidden" />
                                  <Trash2 className="w-4 h-4 hidden group-hover/btn:block" />
                                  <span className="group-hover/btn:hidden">✓ Đã lưu trong kho từ vựng</span>
                                  <span className="hidden group-hover/btn:inline">🗑️ Xóa khỏi kho từ vựng</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="w-4 h-4 text-emerald-600" />
                                  <span>Lưu vào kho từ vựng đã học</span>
                                </>
                              )}
                            </button>

                            {onSelectPracticeWord && (
                              <button
                                onClick={() => onSelectPracticeWord(vocab)}
                                className="mt-1.5 w-full py-1.5 px-2 bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300/80 rounded-xl text-[11px] font-extrabold transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                                <span>🎯 Luyện tập 10 dạng bài</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Direct Action Button to learn NEXT 3 words */}
                {isTeacher && msg.id !== 'msg_init' && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 font-medium italic">
                      Học không giới hạn • Mỗi lần 3 từ mới
                    </span>
                    <button
                      onClick={() =>
                        handleQuickPrompt(
                          `Cho em bài tập mới với 3 từ vựng tiếp theo của Unit ${msgUnitId}`
                        )
                      }
                      className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Cho em bài tập mới (3 từ tiếp theo)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 items-start">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
              <Bot className="w-5 h-5 animate-spin" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-4 text-xs font-semibold text-slate-600 flex items-center gap-2 shadow-xs">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>Cô/Thầy đang chuẩn bị bài học và câu hỏi cho em...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 bg-white border-t border-slate-200/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        <span className="text-[11px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" /> Gợi ý:
        </span>
        <button
          onClick={() => handleQuickPrompt('Bắt đầu bài học hôm nay')}
          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer border border-emerald-200/60"
        >
          🚀 Bắt đầu bài học hôm nay
        </button>
        <button
          onClick={() =>
            handleQuickPrompt(`Bắt đầu bài học Unit ${selectedUnitId} ngay bây giờ`)
          }
          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer border border-slate-200/80"
        >
          📚 Bài học Unit {selectedUnitId}
        </button>
        <button
          onClick={() =>
            handleQuickPrompt(
              `Cho em bài tập mới với 3 từ vựng tiếp theo của Unit ${selectedUnitId}`
            )
          }
          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer border border-emerald-200/80 flex items-center gap-1"
        >
          ✍️ Cho em bài tập mới (3 từ tiếp theo)
        </button>
        <button
          onClick={() => handleQuickPrompt('Thầy/Cô cho em xin một mẹo nhớ Collocation lâu')}
          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer border border-slate-200/80"
        >
          💡 Mẹo nhớ Collocation
        </button>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleSpeechRecognition}
          className={`p-2.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
            isListening
              ? 'bg-red-50 text-red-600 border-red-200 animate-pulse'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
          title={isListening ? 'Đang lắng nghe...' : 'Nói để nhập văn bản (Tiếng Anh)'}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Nhập câu trả lời hoặc câu hỏi cho Cô/Thầy..."
          className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none transition-all"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <span>Gửi</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
