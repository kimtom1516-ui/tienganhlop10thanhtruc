import React from 'react';
import {
  MessageSquare,
  BookOpen,
  BookmarkCheck,
  Layers,
  Award,
  Flame,
  Star,
  GraduationCap,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { UserStats } from '../types';

interface HeaderProps {
  activeTab: 'chat' | 'library' | 'flashcards' | 'quiz' | 'stats';
  setActiveTab: (tab: 'chat' | 'library' | 'flashcards' | 'quiz' | 'stats') => void;
  stats: UserStats;
  selectedUnitId: number;
  setSelectedUnitId: (unitId: number) => void;
  onStartTodayLesson: () => void;
  libraryFilter: 'all' | 'learned';
  onOpenAllLibrary: () => void;
  onOpenLearnedLibrary: () => void;
  learnedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  stats,
  selectedUnitId,
  setSelectedUnitId,
  onStartTodayLesson,
  libraryFilter,
  onOpenAllLibrary,
  onOpenLearnedLibrary,
  learnedCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Logo & Teacher Title */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-slate-800 tracking-tight">
                  Giáo Viên Tiếng Anh 10
                </h1>
                <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">
                  Global Success
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                Nhiệt huyết • Kiên nhẫn • Tâm lý — Mỗi ngày 3 từ vựng
              </p>
            </div>
          </div>

          {/* Quick Actions & Stats */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={onStartTodayLesson}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-emerald-600/20 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Bắt đầu bài học hôm nay</span>
            </button>

            {/* Streak Counter */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200/80 rounded-xl text-amber-900 text-xs font-bold">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-bounce" />
              <span>{stats.streakDays} ngày</span>
            </div>

            {/* Words Learned */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200/80 rounded-xl text-emerald-900 text-xs font-bold">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>{stats.totalWordsLearned} từ</span>
            </div>

            {/* Score */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 border border-purple-200/80 rounded-xl text-purple-900 text-xs font-bold">
              <Star className="w-4 h-4 text-purple-600 fill-purple-600" />
              <span>{stats.totalScore} đ</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 mt-3 pt-2 border-t border-slate-100 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Lớp Học Với Cô/Thầy AI</span>
          </button>

          <button
            onClick={onOpenAllLibrary}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'library' && libraryFilter === 'all'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Kho Từ Vựng 10 Units</span>
          </button>

          <button
            onClick={onOpenLearnedLibrary}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'library' && libraryFilter === 'learned'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>Kho Từ Vựng Đã Học</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                activeTab === 'library' && libraryFilter === 'learned'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {learnedCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'flashcards'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Thẻ Ghi Nhớ (Flashcards)</span>
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Luyện Tập Trắc Nghiệm</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Thành Tích & Huy Chương</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
