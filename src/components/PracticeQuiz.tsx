import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award, ArrowRight, Sparkles, GraduationCap } from 'lucide-react';
import { GLOBAL_SUCCESS_UNITS } from '../data/unitsData';
import { speakText } from '../utils/speech';

interface PracticeQuizProps {
  onQuizComplete: (score: number) => void;
}

export const PracticeQuiz: React.FC<PracticeQuizProps> = ({ onQuizComplete }) => {
  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [currentQuestionIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const unit = GLOBAL_SUCCESS_UNITS.find((u) => u.id === selectedUnitId) || GLOBAL_SUCCESS_UNITS[0];
  const words = unit.vocabulary;

  // All words across units for distractors
  const allWords = useMemo(() => GLOBAL_SUCCESS_UNITS.flatMap((u) => u.vocabulary), []);

  // Generate an authentic mix of Grade 10 exam-format questions for the unit
  const questions = useMemo(() => {
    return words.map((word, idx) => {
      const wrongWords = allWords.filter((w) => w.id !== word.id).map((w) => w.word);
      const shuffledWrong = wrongWords.sort(() => 0.5 - Math.random()).slice(0, 3);
      const options = [word.word, ...shuffledWrong].sort(() => 0.5 - Math.random());

      // Mix question types based on index modulo for authentic exam feel
      const typeIndex = idx % 5;

      if (typeIndex === 0) {
        // 1. Phonetics / IPA Stress
        const wrongIpa = allWords.filter((w) => w.id !== word.id).map((w) => w.ipa).slice(0, 3);
        const ipaOptions = [word.ipa, ...wrongIpa].sort(() => 0.5 - Math.random());
        return {
          id: idx,
          section: 'PHẦN I: PHONETICS & STRESS',
          prompt: `Xác định phiên âm IPA và trọng âm chuẩn của từ "${word.word}":`,
          correctAnswer: word.ipa,
          options: ipaOptions,
          explanation: `Phiên âm IPA chuẩn của từ "${word.word}" là ${word.ipa}.`,
          wordObj: word,
        };
      } else if (typeIndex === 1) {
        // 2. Vocabulary & Grammar Fill-in-the-blank
        const sentencePrompt = word.exampleEn.replace(new RegExp(word.word, 'gi'), '_______');
        return {
          id: idx,
          section: 'PHẦN II: VOCABULARY & GRAMMAR',
          prompt: `Complete the sentence: "${sentencePrompt}"`,
          subPrompt: `Gợi ý dịch: ${word.exampleVi}`,
          correctAnswer: word.word,
          options,
          explanation: `Từ đúng trong ngữ cảnh câu này là "${word.word}" (${word.meaning}).`,
          wordObj: word,
        };
      } else if (typeIndex === 2) {
        // 3. Closest Meaning
        return {
          id: idx,
          section: 'PHẦN III: CLOSEST IN MEANING',
          prompt: `Which word means "${word.meaning}" in Unit ${selectedUnitId}?`,
          correctAnswer: word.word,
          options,
          explanation: `Từ "${word.word}" mang nghĩa là "${word.meaning}".`,
          wordObj: word,
        };
      } else if (typeIndex === 3) {
        // 4. Error Identification
        const errorOptions = [
          `(A) to ${word.word}`,
          `(B) should ${word.word}`,
          `(C) in ${word.word}`,
          `(D) with ${word.word}`,
        ];
        return {
          id: idx,
          section: 'PHẦN IV: ERROR CORRECTION',
          prompt: `Xác định vị trí lỗi sai trong câu: "You must (A) to ${word.word} (B) carefully (C) during (D) class."`,
          correctAnswer: `(A) to ${word.word}`,
          options: errorOptions,
          explanation: `Sau động từ khuyết thiếu "must" dùng động từ nguyên thể không "to" (must ${word.word}).`,
          wordObj: word,
        };
      } else {
        // 5. Communication Exchange
        return {
          id: idx,
          section: 'PHẦN V: COMMUNICATION EXCHANGES',
          prompt: `Lan: "What does '${word.word}' mean in Vietnamese?" — Nam: "It means '_______'!"`,
          correctAnswer: word.meaning,
          options: [
            word.meaning,
            allWords[0]?.meaning || 'môi trường',
            allWords[1]?.meaning || 'trụ cột gia đình',
            allWords[2]?.meaning || 'tình nguyện viên',
          ].sort(() => 0.5 - Math.random()),
          explanation: `Trong giao tiếp, "${word.word}" được dịch là "${word.meaning}".`,
          wordObj: word,
        };
      }
    });
  }, [words, allWords, selectedUnitId]);


  const currentQ = questions[currentQuestionIndex] || questions[0];

  const handleSelectOption = (option: string) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(option);
  };

  const handleCheckAnswer = () => {
    if (!selectedOption) return;
    setIsAnswerSubmitted(true);
    if (selectedOption === currentQ.correctAnswer) {
      setScore((prev) => prev + 10);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      setQuizFinished(true);
      onQuizComplete(score + (selectedOption === currentQ.correctAnswer ? 10 : 0));
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {/* Top Config Header */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-2xl shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-800">
              Bộ Đề Thi Mẫu Tiếng Anh 10 Global Success
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Thi trắc nghiệm chuẩn cấu trúc đề thi Học kì (Phát âm, Trọng âm, Từ vựng, Bị động, Cụm từ...)
            </p>
          </div>
        </div>

        <select
          value={selectedUnitId}
          onChange={(e) => {
            setSelectedUnitId(Number(e.target.value));
            handleRestart();
          }}
          className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          {GLOBAL_SUCCESS_UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              Unit {u.id}: {u.titleVi}
            </option>
          ))}
        </select>
      </div>

      {!quizFinished ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
          {/* Progress Header */}
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 border-b border-slate-100 pb-3">
            <span className="bg-purple-100 text-purple-900 border border-purple-200 px-2.5 py-1 rounded-md">
              {currentQ.section}
            </span>
            <span className="text-emerald-700 font-black text-sm">
              Câu {currentQuestionIndex + 1} / {questions.length} • {score} điểm
            </span>
          </div>

          {/* Question Prompt */}
          <div className="space-y-2">
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              {currentQ.prompt}
            </h3>
            {currentQ.subPrompt && (
              <p className="text-xs text-slate-500 italic">{currentQ.subPrompt}</p>
            )}
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {currentQ.options.map((opt, i) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt === currentQ.correctAnswer;

              let btnStyle =
                'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-emerald-400';

              if (isAnswerSubmitted) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'bg-rose-600 text-white border-rose-600 font-bold';
                } else {
                  btnStyle = 'bg-slate-100 border-slate-200 text-slate-400';
                }
              } else if (isSelected) {
                btnStyle = 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs';
              }

              return (
                <button
                  key={i}
                  onClick={() => handleSelectOption(opt)}
                  disabled={isAnswerSubmitted}
                  className={`p-4 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${btnStyle}`}
                >
                  <span className="w-full text-center">{opt}</span>
                  {isAnswerSubmitted && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-white shrink-0 ml-2" />
                  )}
                  {isAnswerSubmitted && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-white shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Answer Explanation & Example */}
          {isAnswerSubmitted && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-700 animate-fadeIn">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Đáp án đúng: {currentQ.correctAnswer}</span>
                <button
                  onClick={() => speakText(currentQ.wordObj.word)}
                  className="text-emerald-600 hover:text-emerald-800 ml-1"
                  title="Nghe phát âm"
                >
                  🔊
                </button>
              </div>
              <p>
                <span className="font-semibold text-emerald-700">Ví dụ SGK:</span> {currentQ.wordObj.exampleEn}
              </p>
              <p className="text-slate-500 italic pl-4">↳ {currentQ.wordObj.exampleVi}</p>
              {currentQ.explanation && (
                <p className="text-purple-800 font-bold pt-1 bg-purple-50 p-2 rounded-lg border border-purple-200">
                  💡 Giải thích đề thi: {currentQ.explanation}
                </p>
              )}
            </div>
          )}

          {/* Bottom Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            {!isAnswerSubmitted ? (
              <button
                onClick={handleCheckAnswer}
                disabled={!selectedOption}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-extrabold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
              >
                Kiểm tra đáp án
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-extrabold text-xs sm:text-sm shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {currentQuestionIndex + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả đề thi'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Quiz Results Screen */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-3xl flex items-center justify-center mx-auto shadow-md">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-2xl font-extrabold text-slate-800">
              Hoàn Thành Đề Thi Mẫu Unit {selectedUnitId}!
            </h3>
            <p className="text-slate-500 text-sm mt-1 font-medium">
              Thầy/Cô đánh giá bạn có phản xạ từ vựng và ngữ pháp rất tốt!
            </p>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 max-w-sm mx-auto">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Tổng điểm kiểm tra
            </p>
            <p className="text-4xl font-extrabold text-emerald-600 mt-1">
              {score} / {questions.length * 10} điểm
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={handleRestart}
              className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại đề thi</span>
            </button>

            <button
              onClick={() => {
                const nextUnit = (selectedUnitId % 10) + 1;
                setSelectedUnitId(nextUnit);
                handleRestart();
              }}
              className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <span>Làm Đề thi Unit kế tiếp</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
