import React, { useState } from 'react';
import { Search, BookOpen, Sparkles, MessageSquare, ChevronRight, CheckCircle2, BookmarkCheck } from 'lucide-react';
import { GLOBAL_SUCCESS_UNITS } from '../data/unitsData';
import { VocabularyCard } from './VocabularyCard';
import { VocabularyWord } from '../types';

interface UnitLibraryProps {
  onSelectUnitToLearn: (unitId: number) => void;
  onSelectPracticeWord: (word: VocabularyWord) => void;
  learnedWordIds: Set<string>;
  onToggleLearnedWord: (wordId: string) => void;
  viewFilter: 'all' | 'learned';
  setViewFilter: (filter: 'all' | 'learned') => void;
}

export const UnitLibrary: React.FC<UnitLibraryProps> = ({
  onSelectUnitToLearn,
  onSelectPracticeWord,
  learnedWordIds,
  onToggleLearnedWord,
  viewFilter,
  setViewFilter,
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');

  const currentUnit = GLOBAL_SUCCESS_UNITS.find((u) => u.id === selectedUnitId) || GLOBAL_SUCCESS_UNITS[0];

  const allWordsList = GLOBAL_SUCCESS_UNITS.flatMap((u) => u.vocabulary);
  const learnedWordsList = allWordsList.filter((v) => learnedWordIds.has(v.id));

  // Determine base list depending on view mode or search
  let baseWords = viewFilter === 'learned' ? learnedWordsList : currentUnit.vocabulary;

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    baseWords = (viewFilter === 'learned' ? learnedWordsList : allWordsList).filter(
      (v) =>
        v.word.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q) ||
        v.collocationOrFamily.toLowerCase().includes(q)
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Unit Overview Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chương trình SGK Tiếng Anh 10 Global Success</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {viewFilter === 'learned' ? 'Kho Từ Vựng Đã Học' : `Unit ${currentUnit.id}: ${currentUnit.title}`}
            </h2>
            <p className="text-slate-300 text-sm font-medium max-w-xl">
              {viewFilter === 'learned'
                ? `Em đã thuộc xuất sắc ${learnedWordIds.size} từ vựng trọng tâm! Hãy tiếp tục rèn luyện thêm nhé.`
                : currentUnit.description}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-emerald-200">
              <span className="font-bold text-white">Ngữ pháp trọng tâm:</span>
              <span className="bg-white/10 px-2.5 py-1 rounded-lg border border-white/10">
                {currentUnit.grammarFocus}
              </span>
            </div>
          </div>

          <button
            onClick={() => onSelectUnitToLearn(currentUnit.id)}
            className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 active:scale-95"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Học Unit này với Thầy/Cô AI</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Mode Toggle Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              setViewFilter('all');
              setSearchQuery('');
            }}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              viewFilter === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Tất cả từ vựng SGK</span>
          </button>

          <button
            onClick={() => {
              setViewFilter('learned');
              setSearchQuery('');
            }}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              viewFilter === 'learned'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>Kho từ vựng đã học ({learnedWordIds.size})</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm từ vựng, nghĩa, collocation..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Unit Sub-tabs (when in 'all' view and not searching) */}
      {viewFilter === 'all' && !searchQuery && (
        <div className="flex items-center gap-1.5 overflow-x-auto w-full pb-2 scrollbar-none">
          {GLOBAL_SUCCESS_UNITS.map((unit) => (
            <button
              key={unit.id}
              onClick={() => setSelectedUnitId(unit.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedUnitId === unit.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              U{unit.id}: {unit.titleVi}
            </button>
          ))}
        </div>
      )}

      {/* Vocabulary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {baseWords.map((vocab) => (
          <VocabularyCard
            key={vocab.id}
            vocab={vocab}
            onSelectPractice={onSelectPracticeWord}
            isLearned={learnedWordIds.has(vocab.id)}
            onToggleLearned={onToggleLearnedWord}
          />
        ))}
      </div>

      {baseWords.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700">
            {viewFilter === 'learned'
              ? 'Chưa có từ vựng nào trong kho đã học.'
              : 'Không tìm thấy từ vựng khớp với kết quả tìm kiếm.'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {viewFilter === 'learned'
              ? 'Em hãy vào Lớp học với Thầy/Cô AI và bấm "Đánh dấu đã học" ở các thẻ từ vựng nhé!'
              : 'Em thử gõ lại từ vựng hoặc chuyển sang Unit khác xem nhé!'}
          </p>
        </div>
      )}
    </div>
  );
};
