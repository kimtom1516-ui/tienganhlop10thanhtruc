import React, { useState } from 'react';
import {
  Volume2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle,
  HelpCircle,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { GLOBAL_SUCCESS_UNITS } from '../data/unitsData';
import { speakText } from '../utils/speech';

interface FlashcardsViewProps {
  onWordMastered?: (wordId: string) => void;
  learnedWordIds?: Set<string>;
  onToggleLearnedWord?: (wordId: string) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  onWordMastered,
  learnedWordIds,
  onToggleLearnedWord,
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [localMasteredWords, setLocalMasteredWords] = useState<Set<string>>(new Set());

  const currentUnit = GLOBAL_SUCCESS_UNITS.find((u) => u.id === selectedUnitId) || GLOBAL_SUCCESS_UNITS[0];
  const words = currentUnit.vocabulary;
  const currentWord = words[currentIndex] || words[0];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % words.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  const toggleMastered = (wordId: string) => {
    if (onToggleLearnedWord) {
      onToggleLearnedWord(wordId);
    } else {
      setLocalMasteredWords((prev) => {
        const next = new Set(prev);
        if (next.has(wordId)) {
          next.delete(wordId);
        } else {
          next.add(wordId);
        }
        return next;
      });
    }
    if (onWordMastered) onWordMastered(wordId);
  };

  const isMastered = learnedWordIds
    ? learnedWordIds.has(currentWord.id)
    : localMasteredWords.has(currentWord.id);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Unit Selection Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">
            Thẻ Ghi Nhớ (Flashcards)
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Lật thẻ để kiểm tra trí nhớ từ vựng và lắng nghe phát âm chuẩn
          </p>
        </div>

        {/* Unit Selector */}
        <select
          value={selectedUnitId}
          onChange={(e) => {
            setSelectedUnitId(Number(e.target.value));
            setCurrentIndex(0);
            setIsFlipped(false);
          }}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
        >
          {GLOBAL_SUCCESS_UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              Unit {u.id}: {u.titleVi}
            </option>
          ))}
        </select>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs font-bold text-slate-500">
          <span>
            Thẻ {currentIndex + 1} / {words.length}
          </span>
          <span className="text-emerald-600">
            Đã thuộc: {learnedWordIds ? learnedWordIds.size : localMasteredWords.size} từ
          </span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Flashcard Component */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full min-h-[320px] sm:min-h-[360px] bg-white rounded-3xl border-2 border-slate-200/90 shadow-md hover:shadow-lg transition-all duration-300 p-8 flex flex-col justify-between cursor-pointer relative overflow-hidden select-none group"
      >
        {/* Background accent icon */}
        <div className="absolute top-4 right-4 text-slate-200 group-hover:text-emerald-100 transition-colors">
          <RotateCw className="w-6 h-6" />
        </div>

        {/* Card Header Tag */}
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold">
            Unit {selectedUnitId} • {currentWord.partOfSpeech}
          </span>

          <span className="text-xs font-bold text-slate-400">
            {isFlipped ? 'Mặt sau (Nghĩa)' : 'Mặt trước (Từ vựng)'}
          </span>
        </div>

        {/* Card Center Content */}
        {!isFlipped ? (
          <div className="my-auto text-center space-y-3">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">
              {currentWord.word}
            </h3>
            <p className="text-lg font-mono text-emerald-700 font-medium">
              {currentWord.ipa}
            </p>
            <div className="pt-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakText(currentWord.word);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe phát âm</span>
              </button>
            </div>
            <p className="text-xs text-slate-400 italic pt-4">
              (Nhấp vào thẻ để lật xem nghĩa)
            </p>
          </div>
        ) : (
          <div className="my-auto text-center space-y-4">
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 inline-block max-w-md mx-auto">
              <p className="text-xl sm:text-2xl font-bold text-slate-900">
                {currentWord.meaning}
              </p>
            </div>

            <div className="space-y-1 text-xs text-slate-600 max-w-lg mx-auto">
              <p className="font-semibold text-slate-800">
                <span className="text-emerald-600">Ví dụ:</span> {currentWord.exampleEn}
              </p>
              <p className="text-slate-500 italic">↳ {currentWord.exampleVi}</p>
            </div>

            {currentWord.collocationOrFamily && (
              <div className="pt-2 text-xs font-bold text-purple-700 flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                <span>Cụm hay: {currentWord.collocationOrFamily}</span>
              </div>
            )}
          </div>
        )}

        {/* Card Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => toggleMastered(currentWord.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
              isMastered
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            <span>{isMastered ? 'Đã thuộc từ này' : 'Đánh dấu đã thuộc'}</span>
          </button>

          <button
            onClick={() => speakText(currentWord.exampleEn)}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Đọc câu ví dụ</span>
          </button>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={handlePrev}
          className="flex-1 py-3 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Thẻ trước</span>
        </button>

        <button
          onClick={handleNext}
          className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Thẻ tiếp theo</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
