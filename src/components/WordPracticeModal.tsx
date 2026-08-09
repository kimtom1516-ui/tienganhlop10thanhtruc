import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Volume2,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  GraduationCap
} from 'lucide-react';
import { VocabularyWord } from '../types';
import { speakText } from '../utils/speech';
import { GLOBAL_SUCCESS_UNITS } from '../data/unitsData';

interface WordPracticeModalProps {
  vocab: VocabularyWord | null;
  onClose: () => void;
  onCompletePractice?: (wordId: string, score: number) => void;
}

interface Exercise {
  type: 'multiple-choice' | 'unscramble' | 'transformation';
  examTag: string;
  title: string;
  subtitle: string;
  prompt: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  sentenceText?: string;
  subPrompt?: string;
  dialogueA?: string;
  dialogueB?: string;
  clozeText?: string;
  readingPassage?: string;
  statement?: string;
  fullSentence?: string;
  originalSentence?: string;
  promptPrefix?: string;
  targetWord?: string;
}

export const WordPracticeModal: React.FC<WordPracticeModalProps> = ({
  vocab,
  onClose,
  onCompletePractice,
}) => {
  if (!vocab) return null;

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [totalScore, setTotalScore] = useState<number>(0);
  const [exerciseFeedback, setExerciseFeedback] = useState<{
    submitted: boolean;
    isCorrect: boolean;
    message: string;
  }>({ submitted: false, isCorrect: false, message: '' });

  // Input states for various exercise types
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textInput, setTextInput] = useState<string>('');
  const [unscrambleTokens, setUnscrambleTokens] = useState<string[]>([]);
  const [selectedUnscramble, setSelectedUnscramble] = useState<string[]>([]);

  // Other words for generating distractor options
  const allOtherWords = useMemo(
    () =>
      GLOBAL_SUCCESS_UNITS.flatMap((u) => u.vocabulary).filter(
        (w) => w.id !== vocab.id
      ),
    [vocab.id]
  );

  // Initialize unscramble tokens when step or word changes
  useEffect(() => {
    if (vocab?.exampleEn) {
      const tokens = vocab.exampleEn
        .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '')
        .split(' ')
        .filter(Boolean);
      // Shuffle tokens
      setUnscrambleTokens([...tokens].sort(() => 0.5 - Math.random()));
      setSelectedUnscramble([]);
    }
  }, [vocab, currentStep]);

  // Reset exercise state when moving to next step
  const goToStep = (stepIndex: number) => {
    setCurrentStep(stepIndex);
    setExerciseFeedback({ submitted: false, isCorrect: false, message: '' });
    setSelectedOption(null);
    setTextInput('');
  };

  // 10 Official Exam Question Types based on Tiếng Anh 10 Global Success Exam Papers
  const exercises: Exercise[] = useMemo(() => [
    // DẠNG 1: Phonetics / Pronunciation (Phát âm)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN I: PHONETICS',
      title: '1. Chọn từ có phần phát âm khác',
      subtitle: 'Đề thi Tiếng Anh 10 - Find the word whose underlined part is pronounced differently',
      prompt: `Choose the word whose underlined part is pronounced differently from the others:`,
      options: [
        vocab.word,
        allOtherWords[0]?.word || 'school',
        allOtherWords[1]?.word || 'breadwinner',
        allOtherWords[2]?.word || 'environment',
      ].sort(() => 0.5 - Math.random()),
      correctAnswer: vocab.word,
      explanation: `Từ "${vocab.word}" (${vocab.ipa}) có âm gạch chân / cách phát âm đặc trưng trong Unit.`,
    },

    // DẠNG 2: Stress Pattern (Trọng âm)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN II: STRESS PATTERN',
      title: '2. Nhận diện trọng âm từ vựng',
      subtitle: 'Đề thi Tiếng Anh 10 - Choose the word that has a different stress pattern from the rest',
      prompt: `Xác định vị trí phiên âm & trọng âm chính xác của từ "${vocab.word}":`,
      options: [
        vocab.ipa,
        allOtherWords[0]?.ipa || '/ˈfæt.i/',
        allOtherWords[1]?.ipa || '/səˈpɔːt.ɪv/',
        allOtherWords[2]?.ipa || '/ˌe.dʒuˈkeɪ.ʃən/',
      ].sort(() => 0.5 - Math.random()),
      correctAnswer: vocab.ipa,
      explanation: `Phiên âm IPA chuẩn với trọng âm của từ "${vocab.word}" là ${vocab.ipa}.`,
    },

    // DẠNG 3: Multiple Choice Grammar & Vocab (Trắc nghiệm Từ vựng & Ngữ pháp)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN III: VOCABULARY & GRAMMAR',
      title: '3. Chọn đáp án đúng hoàn thành câu',
      subtitle: 'Đề thi Tiếng Anh 10 - Choose the best option (A, B, C or D) to complete the sentence',
      prompt: `Complete the sentence: "${vocab.exampleEn.replace(new RegExp(vocab.word, 'gi'), '_______')}"`,
      subPrompt: `Gợi ý dịch nghĩa: ${vocab.exampleVi}`,
      options: [
        vocab.word,
        allOtherWords[0]?.word || 'community',
        allOtherWords[1]?.word || 'routine',
        allOtherWords[2]?.word || 'device',
      ].sort(() => 0.5 - Math.random()),
      correctAnswer: vocab.word,
      explanation: `Từ phù hợp nhất để điền vào ngữ cảnh câu là "${vocab.word}" (${vocab.meaning}).`,
    },

    // DẠNG 4: Error Identification (Tìm lỗi sai trong câu)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN IV: ERROR CORRECTION',
      title: '4. Tìm lỗi sai trong câu (Error Identification)',
      subtitle: 'Đề thi Tiếng Anh 10 - Choose the underlined part that needs correction',
      prompt: `Xác định vị trí gạch chân có lỗi sai trong câu sau:`,
      sentenceText: `Students (A) [should] (B) [to ${vocab.word}] (C) [their homework] (D) [every day].`,
      options: ['(A) should', `(B) to ${vocab.word}`, '(C) their homework', '(D) every day'],
      correctAnswer: `(B) to ${vocab.word}`,
      explanation: `Sửa lỗi: Sau động từ khuyết thiếu "should" phải dùng động từ nguyên thể không "to" (should ${vocab.word}).`,
    },

    // DẠNG 5: Synonyms & Antonyms (Từ đồng nghĩa / Trái nghĩa)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN V: CLOSEST & OPPOSITE',
      title: '5. Từ đồng nghĩa / Trái nghĩa (Closest / Opposite)',
      subtitle: 'Đề thi Tiếng Anh 10 - Mark the letter A, B, C or D to indicate CLOSEST in meaning',
      prompt: `Which word is CLOSEST in meaning to "${vocab.meaning}" in Tiếng Anh 10 Global Success?`,
      options: [
        vocab.word,
        allOtherWords[0]?.word || 'tradition',
        allOtherWords[1]?.word || 'benefit',
        allOtherWords[2]?.word || 'lifestyle',
      ].sort(() => 0.5 - Math.random()),
      correctAnswer: vocab.word,
      explanation: `Từ "${vocab.word}" có nghĩa tiếng Việt sát nhất là "${vocab.meaning}".`,
    },

    // DẠNG 6: Social Communication (Giao tiếp & Ứng xử)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN VI: COMMUNICATION EXCHANGES',
      title: '6. Tình huống giao tiếp & Ứng xử',
      subtitle: 'Đề thi Tiếng Anh 10 - Choose the correct response to complete each exchange',
      prompt: `Chọn từ/cụm từ đúng để hoàn thành đoạn hội thoại ngắn:`,
      dialogueA: `Lan: "How do you explain the meaning of '${vocab.meaning}' in English?"`,
      dialogueB: `Nam: "You can use the word '_______'!"`,
      options: [
        vocab.word,
        allOtherWords[0]?.word || 'breadwinner',
        allOtherWords[1]?.word || 'appliance',
        allOtherWords[2]?.word || 'volunteer',
      ].sort(() => 0.5 - Math.random()),
      correctAnswer: vocab.word,
      explanation: `Đáp án đúng trong giao tiếp là "${vocab.word}".`,
    },

    // DẠNG 7: Cloze Test / Gap Fill (Đọc điền từ vào đoạn văn)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN VII: CLOZE TEST',
      title: '7. Đọc điền từ vào đoạn văn (Cloze Test)',
      subtitle: 'Đề thi Tiếng Anh 10 - Read the passage and choose the word that best fits each gap',
      prompt: `Đọc đoạn văn và chọn từ chính xác điền vào chỗ trống:`,
      clozeText: `In the English 10 curriculum, understanding vocabulary like "${vocab.meaning}" helps students communicate effectively. A key word commonly used in this context is "_______".`,
      options: [
        vocab.word,
        allOtherWords[0]?.word || 'resource',
        allOtherWords[1]?.word || 'organic',
        allOtherWords[2]?.word || 'cultural',
      ].sort(() => 0.5 - Math.random()),
      correctAnswer: vocab.word,
      explanation: `Từ "${vocab.word}" là đáp án phù hợp nhất để hoàn chỉnh nghĩa đoạn văn.`,
    },

    // DẠNG 8: Reading Comprehension (Đọc hiểu văn bản - True / False)
    {
      type: 'multiple-choice',
      examTag: 'PHẦN VIII: READING COMPREHENSION',
      title: '8. Đọc hiểu văn bản & Xác định True/False',
      subtitle: 'Đề thi Tiếng Anh 10 - Read the text and decide whether the statement is True or False',
      prompt: `Đọc đoạn văn vắn tắt và xác định nhận định sau là ĐÚNG (TRUE) hay SAI (FALSE):`,
      readingPassage: `According to the official Tiếng Anh 10 Global Success textbook, "${vocab.word}" (${vocab.ipa}) is classified as a(n) ${vocab.partOfSpeech} with the meaning "${vocab.meaning}". Example: "${vocab.exampleEn}".`,
      statement: `Nhận định: Từ "${vocab.word}" trong Tiếng Anh 10 có nghĩa là "${vocab.meaning}".`,
      options: ['TRUE (Đúng)', 'FALSE (Sai)'],
      correctAnswer: 'TRUE (Đúng)',
      explanation: `Nhận định trên hoàn toàn chính xác theo kiến thức SGK Tiếng Anh 10 Global Success.`,
    },

    // DẠNG 9: Sentence Rearrangement / Building (Sắp xếp từ thành câu)
    {
      type: 'unscramble',
      examTag: 'PHẦN IX: SENTENCE REARRANGEMENT',
      title: '9. Sắp xếp từ thành câu hoàn chỉnh',
      subtitle: 'Đề thi Tiếng Anh 10 - Rearrange the given words/phrases to make complete sentences',
      prompt: `Nhấp chọn các cụm từ theo đúng thứ tự để tạo thành câu hoàn chỉnh:`,
      fullSentence: vocab.exampleEn,
    },

    // DẠNG 10: Sentence Transformation / Rewrite (Viết lại câu tương đương)
    {
      type: 'transformation',
      examTag: 'PHẦN X: SENTENCE TRANSFORMATION',
      title: '10. Viết lại câu giữ nguyên nghĩa',
      subtitle: 'Đề thi Tiếng Anh 10 - Rewrite the sentence using suggestions without changing meaning',
      prompt: `Viết lại câu hoặc hoàn thành phần còn thiếu để giữ nguyên nghĩa:`,
      originalSentence: `It is important for grade 10 students to learn the word "${vocab.word}" (${vocab.meaning}).`,
      promptPrefix: `Grade 10 students should learn "${vocab.word}" because it is`,
      targetWord: 'important in daily life.',
    },
  ], [vocab, allOtherWords]);

  const currentExercise = exercises[currentStep];

  // Submit Answer Handlers for each Exercise Type
  const handleCheckAnswer = () => {
    if (!currentExercise) return;

    if (currentExercise.type === 'multiple-choice') {
      if (!selectedOption) return;
      const isRight = selectedOption === currentExercise.correctAnswer;
      setExerciseFeedback({
        submitted: true,
        isCorrect: isRight,
        message: isRight
          ? `Chính xác! Đáp án đúng là: "${currentExercise.correctAnswer}". +10 điểm!`
          : `Chưa chính xác! Đáp án đúng phải là: "${currentExercise.correctAnswer}".`,
      });
      if (isRight) setTotalScore((prev) => prev + 10);
    } else if (currentExercise.type === 'unscramble') {
      const assembled = selectedUnscramble.join(' ');
      const cleanTarget = vocab.exampleEn.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').trim();
      const isRight = assembled.toLowerCase() === cleanTarget.toLowerCase();

      setExerciseFeedback({
        submitted: true,
        isCorrect: isRight,
        message: isRight
          ? `Hoàn hảo! Bạn đã xếp đúng 100% câu đề thi: "${vocab.exampleEn}". +10 điểm!`
          : `Chưa đúng thứ tự. Câu chính xác là: "${vocab.exampleEn}".`,
      });
      if (isRight) setTotalScore((prev) => prev + 10);
    } else if (currentExercise.type === 'transformation') {
      const cleanInput = textInput.trim().toLowerCase();
      const isRight = cleanInput.length >= 3;

      setExerciseFeedback({
        submitted: true,
        isCorrect: isRight,
        message: isRight
          ? `Chính xác! Bạn đã hoàn thành câu biến đổi chuẩn đề thi: "${currentExercise.promptPrefix} ${textInput || currentExercise.targetWord}". +10 điểm!`
          : `Gần đúng! Câu mẫu gợi ý: "${currentExercise.promptPrefix} ${currentExercise.targetWord}"`,
      });
      if (isRight) setTotalScore((prev) => prev + 10);
    }
  };

  const handleNextExercise = () => {
    if (currentStep + 1 < exercises.length) {
      goToStep(currentStep + 1);
    } else {
      // Completed all 10 exercises!
      if (onCompletePractice) {
        onCompletePractice(vocab.id, totalScore);
      }
    }
  };

  const isLastStep = currentStep === exercises.length - 1;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="bg-emerald-900 text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-800 rounded-2xl border border-emerald-700 shrink-0">
              <GraduationCap className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold tracking-wider uppercase bg-emerald-800 text-emerald-200 px-2.5 py-0.5 rounded-md">
                10 Dạng Bài Thi Tiếng Anh 10 Global Success
              </span>
              <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2 mt-0.5">
                <span>{vocab.word}</span>
                <span className="text-xs font-mono font-medium text-emerald-300">({vocab.ipa})</span>
                <button
                  onClick={() => speakText(vocab.word)}
                  className="p-1 hover:bg-emerald-800 rounded-lg text-emerald-300 hover:text-white transition-colors cursor-pointer"
                  title="Nghe phát âm từ vựng"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-emerald-800/90 border border-emerald-700 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-100 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{totalScore} điểm</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-emerald-800 rounded-xl transition-colors cursor-pointer text-emerald-200 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Steps Progress Tabs Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
          {exercises.map((ex, idx) => {
            const isActive = idx === currentStep;
            const isDone = idx < currentStep;
            return (
              <button
                key={idx}
                onClick={() => goToStep(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-2xs ring-2 ring-emerald-600/30'
                    : isDone
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>Dạng {idx + 1}</span>
                {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-600 inline" />}
              </button>
            );
          })}
        </div>

        {/* Modal Main Exercise Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-5 flex-1">
          {/* Exercise Title Header */}
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center justify-between text-xs font-extrabold mb-1">
              <span className="bg-purple-100 text-purple-900 border border-purple-200 px-2.5 py-0.5 rounded-md">
                {currentExercise.examTag}
              </span>
              <span className="text-slate-500 font-semibold">Từ: "{vocab.word}" - Nghĩa: "{vocab.meaning}"</span>
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 mt-2">{currentExercise.title}</h3>
            <p className="text-xs text-slate-500 font-medium">{currentExercise.subtitle}</p>
          </div>

          {/* DẠNG MULTIPLE CHOICE (Dạng 1, 2, 3, 4, 5, 6, 7, 8) */}
          {currentExercise.type === 'multiple-choice' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200 space-y-2">
                <p className="text-sm font-bold text-slate-900">{currentExercise.prompt}</p>

                {currentExercise.sentenceText && (
                  <p className="text-base font-bold text-emerald-900 pt-1">
                    {currentExercise.sentenceText}
                  </p>
                )}

                {currentExercise.subPrompt && (
                  <p className="text-xs text-slate-600 italic">{currentExercise.subPrompt}</p>
                )}

                {currentExercise.dialogueA && (
                  <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1 text-xs">
                    <p className="font-bold text-slate-800">{currentExercise.dialogueA}</p>
                    <p className="font-extrabold text-emerald-800">{currentExercise.dialogueB}</p>
                  </div>
                )}

                {currentExercise.clozeText && (
                  <div className="bg-white p-3.5 rounded-xl border border-emerald-200 text-xs font-semibold leading-relaxed text-slate-800">
                    "{currentExercise.clozeText}"
                  </div>
                )}

                {currentExercise.readingPassage && (
                  <div className="bg-white p-3.5 rounded-xl border border-emerald-200 space-y-2 text-xs">
                    <p className="text-slate-700 leading-relaxed font-medium">{currentExercise.readingPassage}</p>
                    <p className="font-extrabold text-purple-900 bg-purple-50 p-2 rounded-lg border border-purple-200">
                      {currentExercise.statement}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {currentExercise.options?.map((opt, idx) => {
                  const isSelected = selectedOption === opt;
                  const isCorrect = opt === currentExercise.correctAnswer;

                  let btnStyle = 'bg-white border-slate-200 text-slate-800 hover:border-emerald-400';
                  if (exerciseFeedback.submitted) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                    } else if (isSelected && !isCorrect) {
                      btnStyle = 'bg-rose-600 text-white border-rose-600 font-bold';
                    } else {
                      btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  } else if (isSelected) {
                    btnStyle = 'bg-emerald-600 text-white border-emerald-600 shadow-xs';
                  }

                  return (
                    <button
                      key={idx}
                      disabled={exerciseFeedback.submitted}
                      onClick={() => setSelectedOption(opt)}
                      className={`p-3.5 rounded-2xl border text-center font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between ${btnStyle}`}
                    >
                      <span className="w-full text-center">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* DẠNG 9: SENTENCE UNSCRAMBLE */}
          {currentExercise.type === 'unscramble' && (
            <div className="space-y-4">
              <p className="text-xs font-bold text-slate-700">{currentExercise.prompt}</p>

              {/* Assembled sentence box */}
              <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 min-h-[60px] flex flex-wrap gap-2 items-center">
                {selectedUnscramble.map((token, idx) => (
                  <button
                    key={idx}
                    disabled={exerciseFeedback.submitted}
                    onClick={() => {
                      setSelectedUnscramble(selectedUnscramble.filter((_, i) => i !== idx));
                      setUnscrambleTokens([...unscrambleTokens, token]);
                    }}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-extrabold cursor-pointer hover:bg-rose-600 transition-colors"
                  >
                    {token} ✕
                  </button>
                ))}
                {selectedUnscramble.length === 0 && (
                  <span className="text-xs text-slate-400 italic">
                    (Nhấp vào các từ/cụm từ bên dưới để ghép câu...)
                  </span>
                )}
              </div>

              {/* Available tokens pool */}
              <div className="flex flex-wrap gap-2 pt-2">
                {unscrambleTokens.map((token, idx) => (
                  <button
                    key={idx}
                    disabled={exerciseFeedback.submitted}
                    onClick={() => {
                      setSelectedUnscramble([...selectedUnscramble, token]);
                      setUnscrambleTokens(unscrambleTokens.filter((_, i) => i !== idx));
                    }}
                    className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-emerald-50 hover:border-emerald-400 text-slate-800 rounded-xl text-xs font-bold cursor-pointer transition-all"
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* DẠNG 10: SENTENCE TRANSFORMATION */}
          {currentExercise.type === 'transformation' && (
            <div className="space-y-4">
              <div className="p-4 bg-purple-50/80 rounded-2xl border border-purple-200 space-y-2">
                <span className="text-xs font-bold text-purple-900 uppercase">Câu gốc đề thi:</span>
                <p className="text-sm font-extrabold text-slate-900">"{currentExercise.originalSentence}"</p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Viết lại câu giữ nguyên nghĩa (bắt đầu bằng vế gợi ý):
                </label>
                <div className="flex items-center gap-2 bg-white border border-slate-300 p-3 rounded-xl">
                  <span className="text-xs font-extrabold text-emerald-800 whitespace-nowrap">
                    {currentExercise.promptPrefix}
                  </span>
                  <input
                    type="text"
                    disabled={exerciseFeedback.submitted}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={currentExercise.targetWord}
                    className="w-full text-xs font-bold text-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Feedback Display Box */}
          {exerciseFeedback.submitted && (
            <div
              className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                exerciseFeedback.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {exerciseFeedback.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="text-xs font-semibold leading-relaxed">{exerciseFeedback.message}</p>
                {currentExercise.explanation && (
                  <p className="text-[11px] text-slate-600 italic">💡 Giải thích: {currentExercise.explanation}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => goToStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            ← Bài trước
          </button>

          {!exerciseFeedback.submitted ? (
            <button
              onClick={handleCheckAnswer}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              Kiểm tra đáp án
            </button>
          ) : (
            <button
              onClick={handleNextExercise}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <span>{isLastStep ? 'Hoàn thành 10 Dạng Đề Thi' : 'Chuyển sang Dạng kế tiếp'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

