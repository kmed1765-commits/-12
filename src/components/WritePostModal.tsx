import React, { useState } from 'react';
import { X, Plus, Trash2, AlertCircle } from 'lucide-react';
import { CommunityCategory, CommunityPost, DentistProfile } from '../types';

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

  if (!isOpen) return null;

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
      authorYears: profile.yearsOfExperience,
      authorRegion: profile.region,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-post-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white border border-neutral-200 rounded-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <div>
            <h2 id="write-post-title" className="text-base font-bold text-[#18181B]">
              익명 새 글 작성
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              표시: 익명 · {profile.careerTrack} {profile.yearsOfExperience}년차 ({profile.region}) · 작성 시 +100P
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div>
            <label htmlFor="post-category" className="block text-xs font-semibold text-[#18181B] mb-1.5">
              토픽 채널
            </label>
            <select
              id="post-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as Exclude<CommunityCategory, '전체' | '인기 베스트'>)}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#1D4ED8]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="post-title" className="block text-xs font-semibold text-[#18181B] mb-1.5">
              제목
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="제목을 입력해 주세요"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label htmlFor="post-content" className="block text-xs font-semibold text-[#18181B] mb-1.5">
              본문
            </label>
            <textarea
              id="post-content"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="개원 고민, 급여·조건 비교, 임상 케이스, 직원 노무 등 자유롭게 작성하세요. (특정 병원 실명 기재 금지)"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div className="pt-2 border-t border-neutral-200">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18181B] cursor-pointer">
              <input
                type="checkbox"
                checked={enablePoll}
                onChange={(e) => setEnablePoll(e.target.checked)}
                className="accent-[#1D4ED8]"
              />
              투표 첨부하기
            </label>

            {enablePoll && (
              <div className="mt-3 p-3.5 bg-[#F8F9FA] border border-neutral-200 rounded-md space-y-2.5">
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="투표 질문"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-md"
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
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-md"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions(pollOptions.filter((_, i) => i !== idx))}
                        aria-label={`선택지 ${idx + 1} 삭제`}
                        className="p-1.5 text-neutral-500 hover:text-[#DC2626] cursor-pointer"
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#18181B] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    선택지 추가
                  </button>
                )}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-center gap-1.5 text-xs text-[#DC2626] font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#64748B] border border-neutral-200 rounded-md hover:bg-neutral-50 cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
            >
              게시하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
