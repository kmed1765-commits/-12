import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2, AlertCircle, BarChart3, Lock, FileText } from 'lucide-react';
import { CommunityCategory, CommunityPost, DentistProfile } from '../types';
import { VerifiedDentistBadge } from './VerifiedDentistBadge';

interface WritePostModalProps {
  isOpen: boolean;
  profile: DentistProfile;
  onClose: () => void;
  onSubmitPost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'views' | 'likes' | 'comments'>) => void;
}

const CATEGORIES: Array<Exclude<CommunityCategory, '전체' | '인기 베스트'>> = [
  '개원·경영',
  '페이·조건',
  '진료·케이스',
  '직원·노무',
  '장비·재료',
  '연차별 라운지',
];

const QUICK_TEMPLATES: Array<{
  label: string;
  category: Exclude<CommunityCategory, '전체' | '인기 베스트'>;
  titlePlaceholder: string;
  bodyTemplate: string;
}> = [
  {
    label: '페이·조건 비교',
    category: '페이·조건',
    titlePlaceholder: '예: 주 4일 세후 850 vs 주 5일 MG 1,100 조건 고민입니다',
    bodyTemplate: '1. 진료 지역 / 연차:\n2. 제시받은 근무요일 및 야간/토요 조건:\n3. 급여 방식 (세전/세후/인센티브·기공료 공제):\n4. 고민되는 핵심 포인트:\n',
  },
  {
    label: '개원 비용·입지',
    category: '개원·경영',
    titlePlaceholder: '예: 48평 5체어 인테리어·보증금 견적 적정선 여쭙습니다',
    bodyTemplate: '1. 상권 유형 (역세권/아파트 배후/신도시):\n2. 전용평수 / 계획 체어 대수:\n3. 보증금·임대료 / 인테리어 견적:\n4. 선배 원장님들께 여쭙고 싶은 점:\n',
  },
  {
    label: '임상 케이스 질문',
    category: '진료·케이스',
    titlePlaceholder: '예: 상악 구치부 발치즉시 식립 토크·보철 로딩 시점',
    bodyTemplate: '1. 환자 연령 및 전신병력 특이사항:\n2. 치식 및 골질/잔존골 소견:\n3. 고민 중인 술식 옵션 (A vs B):\n',
  },
  {
    label: '직원·노무 고민',
    category: '직원·노무',
    titlePlaceholder: '예: 경력 위생사 네트 역산 및 토요 연장수당 세팅 질문',
    bodyTemplate: '1. 상시 근로자 수 (5인 미만 / 5인 이상):\n2. 현재 급여·연차 조건:\n3. 노무·계약서 관련 궁금한 사항:\n',
  },
];

export const WritePostModal: React.FC<WritePostModalProps> = ({
  isOpen,
  profile,
  onClose,
  onSubmitPost,
}) => {
  const [category, setCategory] = useState<Exclude<CommunityCategory, '전체' | '인기 베스트'>>('개원·경영');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [enablePoll, setEnablePoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const applyTemplate = (tpl: (typeof QUICK_TEMPLATES)[number]) => {
    setCategory(tpl.category);
    if (!content.trim()) {
      setContent(tpl.bodyTemplate);
    } else {
      setContent((prev) => `${prev.trimEnd()}\n\n${tpl.bodyTemplate}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('게시글 제목을 입력해 주세요.');
      return;
    }
    if (content.trim().length < 10) {
      setErrorMsg('내용은 최소 10자 이상 작성해 주세요.');
      return;
    }

    let pollData: CommunityPost['poll'] = undefined;
    if (enablePoll) {
      const validOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
      if (!pollQuestion.trim() || validOptions.length < 2) {
        setErrorMsg('투표 질문과 최소 2개 이상의 선택지를 입력해 주세요.');
        return;
      }
      pollData = {
        question: pollQuestion.trim(),
        options: validOptions.map((label, idx) => ({
          id: `new-opt-${Date.now()}-${idx}`,
          label,
          votes: 0,
        })),
      };
    }

    setErrorMsg('');
    onSubmitPost({
      category,
      title: title.trim(),
      content: content.trim(),
      authorTrack: profile.careerTrack,
      authorQualification: profile.qualification,
      authorSpecialistBoard: profile.specialistBoard,
      authorYears: profile.yearsOfExperience,
      authorRegion: profile.region,
      isMine: true,
      poll: pollData,
    });
    setTitle('');
    setContent('');
    setEnablePoll(false);
    setPollQuestion('');
    setPollOptions(['', '']);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 backdrop-blur-xs p-3 sm:p-4 animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-post-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white border border-neutral-200/90 rounded-2xl shadow-2xl overflow-hidden animate-modal-pop"
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-[#FAFBFC]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="write-post-title" className="text-base font-bold text-[#0F172A] tracking-tight">
                새 글 작성
              </h2>
              <span className="text-xs font-semibold text-[#2563EB] tabular-nums">작성 시 +100P</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
              <span>표시 프로필:</span>
              <span className="font-semibold text-[#0F172A]">
                익명 · {profile.careerTrack} {profile.yearsOfExperience}년차
              </span>
              <VerifiedDentistBadge
                isVerified={profile.isVerified}
                qualification={profile.qualification}
                specialistBoard={profile.specialistBoard}
              />
              <span>· {profile.region}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="글쓰기 팝업 닫기"
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-200/60 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Interactive Segmented Topic Chips */}
          <div>
            <span className="block text-xs font-bold text-[#0F172A] mb-2">토픽 채널 선택</span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                        : 'bg-[#F8FAFC] text-[#475569] border-neutral-200 hover:border-neutral-300 hover:text-[#0F172A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1-Click Dental Writing Templates */}
          <div className="p-3 bg-[#F8FAFC] border border-neutral-200/80 rounded-xl flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#475569]">
              <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
              질문 양식 빠른 채우기
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#1E293B] bg-white hover:bg-[#EFF6FF] hover:text-[#1D4ED8] border border-neutral-200 hover:border-[#BFDBFE] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="post-title" className="text-xs font-bold text-[#0F172A]">
                제목
              </label>
              <span className="text-[11px] text-[#94A3B8] tabular-nums">{title.length}/80</span>
            </div>
            <input
              id="post-title"
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="핵심 질문이나 주제를 한눈에 들어오게 적어주세요"
              className="w-full px-3.5 py-2.5 text-sm font-medium bg-[#F8FAFC] border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
            />
          </div>

          {/* Content */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="post-content" className="text-xs font-bold text-[#0F172A]">
                본문 내용
              </label>
              <span className="text-[11px] text-[#94A3B8] tabular-nums">
                {content.trim().length}자 (최소 10자)
              </span>
            </div>
            <textarea
              id="post-content"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="개원 고민, 급여·조건 비교, 임상 케이스, 직원 노무 등 동료 치과의사들과 나눌 이야기를 작성하세요. (특정 병원·개인 실명 기재 금지)"
              className="w-full px-3.5 py-3 text-sm bg-[#F8FAFC] border border-neutral-200 rounded-xl leading-relaxed focus:bg-white focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
            />
          </div>

          {/* Modern Poll Builder Toggle */}
          <div className="p-4 rounded-xl border border-neutral-200/90 bg-[#FAFBFC] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#2563EB]" />
                <div>
                  <span className="text-xs font-bold text-[#0F172A] block">익명 의사 투표 첨부</span>
                  <span className="text-[11px] text-[#64748B]">조건 비교나 의사 결정을 동료 원장님 투표로 확인하세요</span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enablePoll}
                aria-label="투표 첨부 토글"
                onClick={() => setEnablePoll((v) => !v)}
                className={`relative w-10 h-5.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                  enablePoll ? 'bg-[#2563EB]' : 'bg-neutral-300'
                }`}
              >
                <span
                  className={`block w-4 h-4 bg-white rounded-full shadow-xs transition-transform duration-200 ${
                    enablePoll ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {enablePoll && (
              <div className="pt-3 border-t border-neutral-200/80 space-y-2.5 animate-view-enter">
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="투표 질문을 입력하세요 (예: 동일 연차 기준 어느 조건이 나을까요?)"
                  className="w-full px-3 py-2 text-xs font-medium bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...pollOptions];
                        next[idx] = e.target.value;
                        setPollOptions(next);
                      }}
                      placeholder={`선택지 ${idx + 1}`}
                      className="flex-1 px-3 py-2 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions(pollOptions.filter((_, i) => i !== idx))}
                        aria-label={`선택지 ${idx + 1} 삭제`}
                        className="p-1.5 text-neutral-400 hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                {pollOptions.length < 4 && (
                  <button
                    type="button"
                    onClick={() => setPollOptions([...pollOptions, ''])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    선택지 추가 (최대 4개)
                  </button>
                )}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2 text-xs text-[#DC2626] font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer Action Row */}
          <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
              <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              작성 후에도 회원 간 개인 쪽지·연락처 교환은 원천 차단됩니다
            </span>
            <div className="flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#475569] border border-neutral-200 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors active:scale-[0.98] cursor-pointer"
              >
                익명 게시하기
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
