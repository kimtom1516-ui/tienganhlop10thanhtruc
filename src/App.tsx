import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ChatTeacher } from './components/ChatTeacher';
import { UnitLibrary } from './components/UnitLibrary';
import { FlashcardsView } from './components/FlashcardsView';
import { PracticeQuiz } from './components/PracticeQuiz';
import { ProgressStats } from './components/ProgressStats';
import { WordPracticeModal } from './components/WordPracticeModal';
import { ChatMessage, UserStats, VocabularyWord, DailyLearningLog } from './types';
import { GLOBAL_SUCCESS_UNITS } from './data/unitsData';

const LOCAL_STORAGE_LEARNED_KEY = 'global_success_10_learned_words_v1';
const LOCAL_STORAGE_STATS_KEY = 'global_success_10_stats_v1';
const LOCAL_STORAGE_DAILY_LOG_KEY = 'global_success_10_daily_log_v1';

const getTodayDateStr = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const INITIAL_TEACHER_MESSAGE: ChatMessage = {
  id: 'msg_init',
  sender: 'teacher',
  text: `Chào em! Thầy/Cô là giáo viên Tiếng Anh lớp 10 của em đây. 🌟

Thầy/Cô rất vui được đồng hành cùng em chinh phục chương trình **Tiếng Anh 10 Global Success**! Mỗi ngày, Thầy/Cô sẽ giúp em nắm vững **đúng 3 từ vựng trọng tâm**, kèm phiên âm IPA, từ loại, nghĩa mộc mạc dễ hiểu, 1 ví dụ gần gũi và 1 cụm Collocation/Word Family cực hay.

Em đã sẵn sàng chưa? Nhắn ngay **"Bắt đầu bài học hôm nay"** hoặc bấm chọn một **Unit** bất kỳ ở thanh công cụ phía trên để chúng mình cùng học nhé! 💪`,
  timestamp: new Date(),
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'library' | 'flashcards' | 'quiz' | 'stats'>('chat');
  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [messages, setMessages] = useState<ChatMessage[]>([{ ...INITIAL_TEACHER_MESSAGE, unitId: 1 }]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Initialize learnedWordIds from localStorage
  const [learnedWordIds, setLearnedWordIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_LEARNED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return new Set(parsed);
        }
      }
    } catch (e) {
      console.error('Error loading learned word IDs:', e);
    }
    return new Set();
  });

  // Initialize dailyLog from localStorage
  const [dailyLog, setDailyLog] = useState<DailyLearningLog>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_DAILY_LOG_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading daily log:', e);
    }
    return {};
  });

  const [libraryFilter, setLibraryFilter] = useState<'all' | 'learned'>('all');
  const [activePracticeWord, setActivePracticeWord] = useState<VocabularyWord | null>(null);

  // Initialize stats from localStorage
  const [stats, setStats] = useState<UserStats>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_STATS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading stats:', e);
    }
    return {
      streakDays: 0,
      totalWordsLearned: 0,
      completedExercises: 1,
      totalScore: 20,
      lastActiveDate: new Date().toISOString(),
      badges: ['b1'],
    };
  });

  // Backfill dailyLog if empty but learnedWordIds has items
  useEffect(() => {
    if (learnedWordIds.size > 0 && Object.keys(dailyLog).length === 0) {
      const today = getTodayDateStr();
      setDailyLog({
        [today]: Array.from(learnedWordIds),
      });
    }
  }, []);

  // Save learnedWordIds to localStorage whenever changed
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_LEARNED_KEY, JSON.stringify(Array.from(learnedWordIds)));
    } catch (e) {
      console.error('Error saving learned word IDs:', e);
    }
  }, [learnedWordIds]);

  // Save dailyLog and update stats
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_DAILY_LOG_KEY, JSON.stringify(dailyLog));
    } catch (e) {
      console.error('Error saving daily log:', e);
    }

    let daysWith3Plus = 0;
    (Object.values(dailyLog) as string[][]).forEach((wordList) => {
      if (wordList && Array.isArray(wordList) && wordList.length >= 3) {
        daysWith3Plus++;
      }
    });

    setStats((prev) => ({
      ...prev,
      streakDays: daysWith3Plus,
      totalWordsLearned: learnedWordIds.size,
    }));
  }, [dailyLog, learnedWordIds.size]);

  // Save stats to localStorage whenever changed
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(stats));
    } catch (e) {
      console.error('Error saving stats:', e);
    }
  }, [stats]);

  const handleToggleLearnedWord = (wordId: string) => {
    const today = getTodayDateStr();

    setLearnedWordIds((prevLearned) => {
      const nextLearned = new Set(prevLearned);
      const isAdding = !nextLearned.has(wordId);

      if (isAdding) {
        nextLearned.add(wordId);
      } else {
        nextLearned.delete(wordId);
      }

      setDailyLog((prevLog) => {
        const newLog: DailyLearningLog = { ...prevLog };

        if (isAdding) {
          const todayList = newLog[today] ? [...newLog[today]] : [];
          if (!todayList.includes(wordId)) {
            todayList.push(wordId);
          }
          newLog[today] = todayList;
        } else {
          Object.keys(newLog).forEach((dKey) => {
            newLog[dKey] = newLog[dKey].filter((id) => id !== wordId);
            if (newLog[dKey].length === 0) {
              delete newLog[dKey];
            }
          });
        }

        return newLog;
      });

      return nextLearned;
    });
  };

  const handleDeleteLastLesson = () => {
    setMessages((prev) => {
      // Find index of last teacher message that is not the initial greeting
      const teacherMsgIndices = prev
        .map((m, idx) => (m.sender === 'teacher' && m.id !== 'msg_init' ? idx : -1))
        .filter((idx) => idx !== -1);

      if (teacherMsgIndices.length === 0) {
        return prev;
      }

      const lastTeacherIndex = teacherMsgIndices[teacherMsgIndices.length - 1];
      // Also remove preceding student trigger message if it exists right before
      const deleteStartIndex = lastTeacherIndex > 0 && prev[lastTeacherIndex - 1].sender === 'student'
        ? lastTeacherIndex - 1
        : lastTeacherIndex;

      return prev.filter((_, idx) => idx < deleteStartIndex);
    });
  };

  const handleDeleteSingleMessage = (messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
  };

  const handleClearAllChat = () => {
    setMessages([INITIAL_TEACHER_MESSAGE]);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'student',
      text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Find current active unit
      const currentUnit =
        GLOBAL_SUCCESS_UNITS.find((u) => u.id === selectedUnitId) || GLOBAL_SUCCESS_UNITS[0];

      // Collect word IDs taught in previous teacher messages for this unit
      const taughtWordIdsInUnit = new Set<string>();
      messages.forEach((m) => {
        if (m.sender === 'teacher' && m.vocabCardData) {
          m.vocabCardData.forEach((w) => taughtWordIdsInUnit.add(w.id));
        }
      });

      // Filter unit vocabulary for words not yet taught in this conversation
      let untaught = currentUnit.vocabulary.filter((w) => !taughtWordIdsInUnit.has(w.id));

      if (untaught.length < 3) {
        // If all words have been taught, pick words that are not in learnedWordIds or reset
        const unlearned = currentUnit.vocabulary.filter((w) => !learnedWordIds.has(w.id));
        if (unlearned.length >= 3) {
          untaught = unlearned;
        } else {
          untaught = [...currentUnit.vocabulary];
        }
      }

      const wordsToTeach = untaught.slice(0, 3);

      // Prepare history format for API
      const history = messages.map((m) => ({
        role: m.sender,
        parts: [{ text: m.text }],
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          history,
          unitId: selectedUnitId,
          wordsToTeach,
        }),
      });

      if (!res.ok) {
        throw new Error('Đã xảy ra lỗi khi gửi bài cho Thầy/Cô.');
      }

      const data = await res.json();
      const teacherReplyText = data.reply || 'Thầy/Cô chưa nhận được câu trả lời. Em thử gửi lại nha!';

      const lowerText = text.toLowerCase();
      const isNewLessonRequest =
        lowerText.includes('bắt đầu') ||
        lowerText.includes('bài học') ||
        lowerText.includes('bài tập mới') ||
        lowerText.includes('từ vựng mới') ||
        lowerText.includes('unit') ||
        teacherReplyText.includes('🌸') ||
        teacherReplyText.includes('1.') ||
        teacherReplyText.includes('3 từ vựng tiếp theo');

      const teacherMsg: ChatMessage = {
        id: `msg_teacher_${Date.now()}`,
        sender: 'teacher',
        text: teacherReplyText,
        timestamp: new Date(),
        unitId: selectedUnitId,
        vocabCardData: isNewLessonRequest ? wordsToTeach : undefined,
      };

      setMessages((prev) => [...prev, teacherMsg]);

      // Check if teacher awarded points / evaluated answer
      if (teacherReplyText.includes('/10') || teacherReplyText.includes('điểm') || teacherReplyText.includes('Khen') || teacherReplyText.includes('khen')) {
        setStats((prev) => ({
          ...prev,
          totalScore: prev.totalScore + 10,
          completedExercises: prev.completedExercises + 1,
          totalWordsLearned: prev.totalWordsLearned + 3,
        }));
      }
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'teacher',
          text: 'Thầy/Cô đang gặp gián đoạn kết nối một chút. Em bấm gửi lại giúp Thầy/Cô nhé!',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartTodayLesson = () => {
    setActiveTab('chat');
    handleSendMessage('Bắt đầu bài học hôm nay');
  };

  const handleSelectUnitToLearn = (unitId: number) => {
    setSelectedUnitId(unitId);
    setActiveTab('chat');
    handleSendMessage(`Bắt đầu bài học từ vựng Unit ${unitId}`);
  };

  const handleSelectPracticeWord = (word: VocabularyWord) => {
    setActivePracticeWord(word);
  };

  const handleQuizComplete = (earnedScore: number) => {
    setStats((prev) => ({
      ...prev,
      totalScore: prev.totalScore + earnedScore,
      completedExercises: prev.completedExercises + 1,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100/60 font-sans text-slate-800 antialiased flex flex-col">
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={stats}
        selectedUnitId={selectedUnitId}
        setSelectedUnitId={setSelectedUnitId}
        onStartTodayLesson={handleStartTodayLesson}
        libraryFilter={libraryFilter}
        onOpenAllLibrary={() => {
          setLibraryFilter('all');
          setActiveTab('library');
        }}
        onOpenLearnedLibrary={() => {
          setLibraryFilter('learned');
          setActiveTab('library');
        }}
        learnedCount={learnedWordIds.size}
      />

      {/* Main Content View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'chat' && (
          <ChatTeacher
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            selectedUnitId={selectedUnitId}
            setSelectedUnitId={setSelectedUnitId}
            learnedWordIds={learnedWordIds}
            onToggleLearnedWord={handleToggleLearnedWord}
            onSelectPracticeWord={handleSelectPracticeWord}
            onDeleteLastLesson={handleDeleteLastLesson}
            onDeleteSingleMessage={handleDeleteSingleMessage}
            onClearAllChat={handleClearAllChat}
          />
        )}

        {activeTab === 'library' && (
          <UnitLibrary
            onSelectUnitToLearn={handleSelectUnitToLearn}
            onSelectPracticeWord={handleSelectPracticeWord}
            learnedWordIds={learnedWordIds}
            onToggleLearnedWord={handleToggleLearnedWord}
            viewFilter={libraryFilter}
            setViewFilter={setLibraryFilter}
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardsView
            learnedWordIds={learnedWordIds}
            onToggleLearnedWord={handleToggleLearnedWord}
            onWordMastered={() => {
              setStats((prev) => ({
                ...prev,
                totalWordsLearned: prev.totalWordsLearned + 1,
              }));
            }}
          />
        )}

        {activeTab === 'quiz' && (
          <PracticeQuiz onQuizComplete={handleQuizComplete} />
        )}

        {activeTab === 'stats' && (
          <ProgressStats
            stats={stats}
            dailyLog={dailyLog}
            learnedWordIds={learnedWordIds}
            onToggleLearnedWord={handleToggleLearnedWord}
            onSelectPracticeWord={handleSelectPracticeWord}
            onGoToChatNewLesson={() => {
              setActiveTab('chat');
              handleSendMessage(`Cho em bài tập mới với 3 từ vựng tiếp theo của Unit ${selectedUnitId}`);
            }}
          />
        )}
      </main>

      {/* Word Practice Modal (10 Exercise Modes) */}
      <WordPracticeModal
        vocab={activePracticeWord}
        onClose={() => setActivePracticeWord(null)}
        onCompletePractice={(wordId, score) => {
          setStats((prev) => ({
            ...prev,
            totalScore: prev.totalScore + score,
            completedExercises: prev.completedExercises + 1,
          }));
          setActivePracticeWord(null);
        }}
      />
    </div>
  );
}
