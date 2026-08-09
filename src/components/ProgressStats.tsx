import React, { useState } from 'react';
import {
  Award,
  Flame,
  BookOpen,
  Star,
  CheckCircle2,
  Trophy,
  Sparkles,
  Calendar,
  AlertCircle,
  Volume2,
  Zap,
  BookmarkCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { UserStats, DailyLearningLog, VocabularyWord } from '../types';
import { GLOBAL_SUCCESS_UNITS } from '../data/unitsData';
import { speakText } from '../utils/speech';

interface ProgressStatsProps {
  stats: UserStats;
  dailyLog: DailyLearningLog;
  learnedWordIds: Set<string>;
  onToggleLearnedWord?: (wordId: string) => void;
  onSelectPracticeWord?: (word: VocabularyWord) => void;
  onGoToChatNewLesson?: () => void;
}

export const ProgressStats: React.FC<ProgressStatsProps> = ({
  stats,
  dailyLog,
  learnedWordIds,
  onToggleLearnedWord,
  onSelectPracticeWord,
  onGoToChatNewLesson,
}) => {
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  // Flatten all words across all units for quick lookup
  const allWordsMap = React.useMemo(() => {
    const map = new Map<string, VocabularyWord>();
    GLOBAL_SUCCESS_UNITS.forEach((unit) => {
      unit.vocabulary.forEach((word) => {
        map.set(word.id, word);
      });
    });
    return map;
  }, []);

  // Sorted list of dates (Newest first)
  const sortedDateEntries = React.useMemo(() => {
    return Object.entries(dailyLog).sort((a, b) => b[0].localeCompare(a[0]));
  }, [dailyLog]);

  // Count stats by days
  const daysWith3Plus = sortedDateEntries.filter(([_, words]) => words.length >= 3).length;
  const daysWith2 = sortedDateEntries.filter(([_, words]) => words.length === 2).length;
  const daysWith1 = sortedDateEntries.filter(([_, words]) => words.length === 1).length;

  const toggleExpandDate = (dateStr: string) => {
    setExpandedDates((prev) => {
      const next = new Set(prev);
      if (next.has(dateStr)) {
        next.delete(dateStr);
      } else {
        next.add(dateStr);
      }
      return next;
    });
  };

  const formatDateVi = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const date = new Date(year, month, day);
        return date.toLocaleDateString('vi-VN', {
          weekday: 'long',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });
      }
    } catch (e) {
      console.error(e);
    }
    return dateStr;
  };

  const BADGES = [
    {
      id: 'b1',
      title: 'Dũng Sĩ Khởi Đầu',
      description: 'Hoàn thành bài học từ vựng đầu tiên cùng Thầy/Cô AI',
      icon: '🚀',
      unlocked: true,
    },
    {
      id: 'b2',
      title: 'Chăm Chỉ 3 Ngày',
      description: 'Đạt chỉ tiêu học từ vựng trong 3 ngày',
      icon: '🔥',
      unlocked: daysWith3Plus >= 3,
    },
    {
      id: 'b3',
      title: 'Bậc Thầy Collocation',
      description: 'Hoàn thành vận dụng 5 bài tập Collocation chuẩn lớp 10',
      icon: '✨',
      unlocked: stats.completedExercises >= 5,
    },
    {
      id: 'b4',
      title: 'Chiến Binh Global Success',
      description: 'Tích lũy từ 50 điểm trở lên trong các bài tập vận dụng',
      icon: '👑',
      unlocked: stats.totalScore >= 50,
    },
    {
      id: 'b5',
      title: 'Trùm Từ Vựng 15+',
      description: 'Lưu từ 15 từ vựng trở lên vào kho kiến thức',
      icon: '📚',
      unlocked: learnedWordIds.size >= 15,
    },
    {
      id: 'b6',
      title: 'Chinh Phục 7 Ngày',
      description: 'Hoàn thành chỉ tiêu học 3 từ/ngày trong 7 ngày',
      icon: '🏆',
      unlocked: daysWith3Plus >= 7,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-6 sm:p-7 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-emerald-400 to-transparent pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Chỉ Tiêu Hàng Ngày: 3 Từ Vựng / Ngày = 1 Ngày Hoàn Thành</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5 tracking-tight">
            <Trophy className="w-7 h-7 text-amber-400" />
            <span>Tiến Độ & Lịch Sử Học Tập</span>
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed max-w-2xl font-medium">
            Mỗi ngày khi em lưu đủ **3 từ vựng**, hệ thống sẽ ghi nhận **1 ngày học hoàn thành**. Em có thể bấm chọn bài tập mới để học bao nhiêu nhóm 3 từ trong ngày tùy thích!
          </p>
        </div>
      </div>

      {/* Primary Goal Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200/80 shadow-xs text-center space-y-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-50 rounded-bl-full pointer-events-none" />
          <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mx-auto mb-1.5 shadow-2xs">
            <Flame className="w-5 h-5 fill-emerald-600" />
          </div>
          <p className="text-[11px] font-black text-emerald-700 uppercase tracking-wide">Số ngày đạt mục tiêu</p>
          <p className="text-2xl font-black text-slate-800">{daysWith3Plus} <span className="text-xs font-bold text-slate-500">ngày</span></p>
          <p className="text-[10px] text-emerald-600 font-bold">🎯 (Lưu từ 3 từ/ngày)</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200/80 shadow-xs text-center space-y-1">
          <div className="w-10 h-10 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center mx-auto mb-1.5 shadow-2xs">
            <Calendar className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-[11px] font-black text-amber-700 uppercase tracking-wide">Số ngày học 2 từ</p>
          <p className="text-2xl font-black text-slate-800">{daysWith2} <span className="text-xs font-bold text-slate-500">ngày</span></p>
          <p className="text-[10px] text-amber-600 font-bold">⚠️ (Cần thêm 1 từ)</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-blue-200/80 shadow-xs text-center space-y-1">
          <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mx-auto mb-1.5 shadow-2xs">
            <BookOpen className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-[11px] font-black text-blue-700 uppercase tracking-wide">Số ngày học 1 từ</p>
          <p className="text-2xl font-black text-slate-800">{daysWith1} <span className="text-xs font-bold text-slate-500">ngày</span></p>
          <p className="text-[10px] text-blue-600 font-bold">ℹ️ (Cần thêm 2 từ)</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs text-center space-y-1">
          <div className="w-10 h-10 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center mx-auto mb-1.5 shadow-2xs">
            <BookmarkCheck className="w-5 h-5 text-purple-600" />
          </div>
          <p className="text-[11px] font-black text-slate-500 uppercase tracking-wide">Tổng từ trong kho</p>
          <p className="text-2xl font-black text-slate-800">{learnedWordIds.size} <span className="text-xs font-bold text-slate-500">từ</span></p>
          <p className="text-[10px] text-purple-600 font-bold">✨ Đã lưu vĩnh viễn</p>
        </div>
      </div>

      {/* Daily Learning History Section */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <span>Lịch Sử Học Từ Vựng Chi Tiết Theo Ngày</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Xem lại danh sách từ vựng em đã tích lũy trong từng ngày
            </p>
          </div>

          {onGoToChatNewLesson && (
            <button
              onClick={onGoToChatNewLesson}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>Học tiếp 3 từ mới hôm nay</span>
            </button>
          )}
        </div>

        {sortedDateEntries.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
            <p className="text-sm font-bold text-slate-600">Em chưa lưu từ vựng nào vào kho từ vựng.</p>
            <p className="text-xs text-slate-400">
              Hãy bấm vào nút **"Lưu vào kho từ vựng đã học"** ở thẻ bài học để hệ thống bắt đầu ghi nhận lịch sử cho em nha!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedDateEntries.map(([dateStr, wordIds]) => {
              const count = wordIds.length;
              const isGoalMet = count >= 3;
              const isTwoWords = count === 2;
              const isOneWord = count === 1;

              const isExpanded = expandedDates.has(dateStr);

              // Find word objects
              const wordsInDay = wordIds
                .map((id) => allWordsMap.get(id))
                .filter((w): w is VocabularyWord => w !== undefined);

              return (
                <div
                  key={dateStr}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isGoalMet
                      ? 'bg-emerald-50/30 border-emerald-200/90'
                      : isTwoWords
                      ? 'bg-amber-50/30 border-amber-200/90'
                      : 'bg-blue-50/30 border-blue-200/90'
                  }`}
                >
                  {/* Date Header Accordion Trigger */}
                  <div
                    onClick={() => toggleExpandDate(dateStr)}
                    className="p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-2xs ${
                          isGoalMet
                            ? 'bg-emerald-600 text-white'
                            : isTwoWords
                            ? 'bg-amber-500 text-white'
                            : 'bg-blue-500 text-white'
                        }`}
                      >
                        {count}
                      </div>

                      <div>
                        <h4 className="text-sm font-black text-slate-800 capitalize">
                          {formatDateVi(dateStr)}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-medium">
                          Đã lưu {count} từ vựng vào kho kiến thức
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isGoalMet && (
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black border border-emerald-300/80 flex items-center gap-1 shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>🎯 Đạt chỉ tiêu ngày (+1 ngày học)</span>
                        </span>
                      )}

                      {isTwoWords && (
                        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300/80 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>🟡 Học 2 từ (Thiếu 1 từ để đạt chỉ tiêu)</span>
                        </span>
                      )}

                      {isOneWord && (
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-bold border border-blue-300/80 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-blue-600" />
                          <span>🔵 Học 1 từ (Thiếu 2 từ để đạt chỉ tiêu)</span>
                        </span>
                      )}

                      <button className="p-1 text-slate-400 hover:text-slate-600 transition-colors">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Words List */}
                  {isExpanded && (
                    <div className="p-4 pt-0 border-t border-slate-200/60 mt-1 space-y-3 bg-white/80">
                      <p className="text-xs font-bold text-slate-500 pt-3">
                        Danh sách từ vựng đã học ngày {formatDateVi(dateStr)}:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {wordsInDay.map((vocab) => {
                          const isLearned = learnedWordIds.has(vocab.id);

                          return (
                            <div
                              key={vocab.id}
                              className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 relative group hover:border-emerald-300 transition-all"
                            >
                              <div className="flex items-start justify-between gap-1">
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-sm font-black text-slate-800">
                                      {vocab.word}
                                    </span>
                                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                                      {vocab.partOfSpeech}
                                    </span>
                                  </div>
                                  <p className="text-xs text-emerald-700 font-bold font-mono">
                                    {vocab.ipa}
                                  </p>
                                </div>

                                <button
                                  onClick={() => speakText(vocab.word)}
                                  className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors cursor-pointer"
                                  title="Phát âm từ này"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <p className="text-xs font-medium text-slate-700 line-clamp-2">
                                <span className="font-bold text-slate-900">Nghĩa:</span> {vocab.meaning}
                              </p>

                              <p className="text-[11px] text-slate-500 italic line-clamp-1">
                                {vocab.exampleEn}
                              </p>

                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[11px]">
                                <span className="text-slate-400 font-mono text-[10px]">
                                  Unit {vocab.unitId}
                                </span>

                                <div className="flex items-center gap-1">
                                  {onSelectPracticeWord && (
                                    <button
                                      onClick={() => onSelectPracticeWord(vocab)}
                                      className="px-2 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold rounded-md text-[10px] transition-colors cursor-pointer"
                                    >
                                      ✍️ Luyện tập
                                    </button>
                                  )}

                                  {onToggleLearnedWord && (
                                    <button
                                      onClick={() => onToggleLearnedWord(vocab.id)}
                                      className={`px-2 py-0.5 rounded-md font-bold text-[10px] transition-colors cursor-pointer ${
                                        isLearned
                                          ? 'bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-700'
                                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                      }`}
                                    >
                                      {isLearned ? '✓ Đã lưu' : '+ Lưu từ'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Badges Section */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-600" />
          <span>Huy Chương & Danh Hiệu Đã Đạt Được</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {BADGES.map((b) => (
            <div
              key={b.id}
              className={`p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                b.unlocked
                  ? 'bg-emerald-50/50 border-emerald-200 text-slate-800 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
              }`}
            >
              <div className="text-2xl shrink-0 p-2 bg-white rounded-xl shadow-2xs border border-slate-100">
                {b.icon}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1">
                  <h4 className="text-sm font-bold">{b.title}</h4>
                  {b.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <p className="text-xs text-slate-500 leading-snug">{b.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

