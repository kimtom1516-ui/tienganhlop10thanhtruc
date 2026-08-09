import React from 'react';
import { Volume2, Sparkles, BookOpen, CheckCircle2, Bookmark, Trash2 } from 'lucide-react';
import { VocabularyWord } from '../types';
import { speakText } from '../utils/speech';

interface VocabularyCardProps {
  vocab: VocabularyWord;
  onSelectPractice?: (word: VocabularyWord) => void;
  isLearned?: boolean;
  onToggleLearned?: (wordId: string) => void;
}

export const VocabularyCard: React.FC<VocabularyCardProps> = ({
  vocab,
  onSelectPractice,
  isLearned,
  onToggleLearned,
}) => {
  const getBadgeColor = (pos: string) => {
    switch (pos) {
      case 'Noun':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Verb':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Adjective':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Adverb':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-teal-100 text-teal-800 border-teal-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 group flex flex-col justify-between">
      <div>
        {/* Top bar: Word + Audio + Part of Speech */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight group-hover:text-emerald-700 transition-colors">
                {vocab.word}
              </h3>
              <button
                onClick={() => speakText(vocab.word)}
                className="p-1.5 rounded-full text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors cursor-pointer"
                title="Nghe phát âm chuẩn"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm font-mono text-slate-500 mt-0.5">{vocab.ipa}</p>
          </div>

          <span
            className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getBadgeColor(
              vocab.partOfSpeech
            )}`}
          >
            {vocab.partOfSpeech}
          </span>
        </div>

        {/* Vietnamese Meaning */}
        <div className="my-3 py-2 px-3 bg-slate-50 rounded-xl border border-slate-100">
          <p className="text-sm font-semibold text-slate-800">{vocab.meaning}</p>
        </div>

        {/* Example Sentence */}
        <div className="mb-3 space-y-1 text-xs">
          <div className="flex items-start gap-1.5 text-slate-700 font-medium">
            <span className="text-emerald-600 font-bold shrink-0">Ex:</span>
            <div className="flex-1">
              <span>{vocab.exampleEn}</span>
              <button
                onClick={() => speakText(vocab.exampleEn)}
                className="inline-block ml-1 text-slate-400 hover:text-emerald-600 align-middle"
                title="Nghe câu ví dụ"
              >
                <Volume2 className="w-3 h-3 inline" />
              </button>
            </div>
          </div>
          <p className="text-slate-500 italic pl-5">↳ {vocab.exampleVi}</p>
        </div>

        {/* Collocation or Word Family */}
        {vocab.collocationOrFamily && (
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50/60 p-2 rounded-lg">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="font-semibold text-slate-700 shrink-0">Cụm hay:</span>
            <span className="font-medium text-emerald-900 truncate">{vocab.collocationOrFamily}</span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2">
        {onToggleLearned && (
          <button
            onClick={() => onToggleLearned(vocab.id)}
            className={`w-full py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 group/btn ${
              isLearned
                ? 'bg-emerald-600 hover:bg-rose-600 text-white shadow-2xs'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300/80'
            }`}
            title={isLearned ? 'Nhấp để xóa từ vựng này khỏi kho từ vựng' : 'Nhấp để lưu vào kho từ vựng vĩnh viễn'}
          >
            {isLearned ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 group-hover/btn:hidden" />
                <Trash2 className="w-3.5 h-3.5 hidden group-hover/btn:block" />
                <span className="group-hover/btn:hidden">✓ Đã lưu trong kho từ vựng</span>
                <span className="hidden group-hover/btn:inline">🗑️ Xóa khỏi kho từ vựng</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5 text-emerald-600" />
                <span>Lưu vào kho từ vựng đã học</span>
              </>
            )}
          </button>
        )}

        {onSelectPractice && (
          <button
            onClick={() => onSelectPractice(vocab)}
            className="w-full py-2 px-3 text-xs font-extrabold text-purple-900 bg-purple-100/90 hover:bg-purple-200 border border-purple-300/80 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
          >
            <BookOpen className="w-3.5 h-3.5 text-purple-700" />
            <span>🎯 Luyện tập 10 dạng bài (Nói, Viết, Điền từ...)</span>
          </button>
        )}
      </div>
    </div>
  );
};
