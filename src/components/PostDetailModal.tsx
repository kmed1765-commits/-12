import React, { useEffect, useState } from 'react';
import { X, ThumbsUp, MessageSquare, Bookmark, Check, Lock } from 'lucide-react';
import { CommunityPost, DentistProfile } from '../types';
import { VerifiedDentistBadge } from './VerifiedDentistBadge';

interface PostDetailModalProps {
  post: CommunityPost | null;
  profile: DentistProfile;
  onClose: () => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onRequireVerify: () => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  profile,
  onClose,
  onToggleLike,
  onToggleBookmark,
  onVotePoll,
  onAddComment,
  onRequireVerify,
}) => {
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!post) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, onClose]);

  if (!post) return null;

  const totalVotes = post.poll
    ? post.poll.options.reduce((sum, opt) => sum + opt.votes, 0)
    : 0;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.isVerified) {
      onRequireVerify();
      return;
    }
    if (!commentText.trim()) {
      setError('댓글 내용을 입력해 주세요.');
      return;
    }
    setError('');
    onAddComment(post.id, commentText.trim());
    setCommentText('');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4 animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white border border-neutral-200 rounded-2xl shadow-xl overflow-hidden animate-modal-pop"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 shrink-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
            <span className="font-semibold text-[#2563EB]">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#111827]">
              익명 · {post.authorTrack} {post.authorYears}년차
            </span>
            <VerifiedDentistBadge
              isVerified
              qualification={post.authorQualification}
              specialistBoard={post.authorSpecialistBoard}
            />
            <span aria-hidden="true">·</span>
            <span>{post.authorRegion}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="게시글 닫기"
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div>
            <h2 id="post-detail-title" className="text-lg sm:text-xl font-bold text-[#111827] leading-snug">
              {post.title}
            </h2>
            <div className="mt-2 flex items-center gap-3 text-xs text-[#9CA3AF] tabular-nums">
              <span>{post.createdAt}</span>
              <span aria-hidden="true">·</span>
              <span>조회 {post.views.toLocaleString()}</span>
            </div>
          </div>

          <div className="text-sm sm:text-[15px] text-[#111827] leading-[1.7] whitespace-pre-line">
            {post.content}
          </div>

          {/* Embedded Poll */}
          {post.poll && (
            <div className="p-4 bg-[#F9FAFB] border border-neutral-200/80 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#111827]">{post.poll.question}</p>
                <span className="text-xs text-[#6B7280] tabular-nums">{totalVotes}명 참여</span>
              </div>
              <div className="space-y-2">
                {post.poll.options.map((opt) => {
                  const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                  const isSelected = post.poll?.votedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onVotePoll(post.id, opt.id)}
                      className={`relative w-full text-left px-3.5 py-2.5 border rounded-lg overflow-hidden transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#2563EB] bg-white ring-1 ring-[#2563EB]/20'
                          : 'border-neutral-200 bg-white hover:border-neutral-300'
                      }`}
                    >
                      <div
                        className={`absolute inset-y-0 left-0 transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isSelected ? 'bg-[#2563EB]/12' : 'bg-neutral-100'
                        }`}
                        style={{ width: `${post.poll?.votedOptionId ? pct : 0}%` }}
                      />
                      <div className="relative flex items-center justify-between gap-2 text-xs">
                        <span className={`font-medium ${isSelected ? 'text-[#2563EB] font-semibold' : 'text-[#111827]'}`}>
                          {isSelected && <Check className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />}
                          {opt.label}
                        </span>
                        {post.poll?.votedOptionId && (
                          <span className="font-bold text-[#111827] tabular-nums shrink-0">
                            {pct}%
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleLike(post.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border rounded-lg transition-all active:scale-95 cursor-pointer tabular-nums ${
                  post.isLiked
                    ? 'border-[#2563EB] text-[#2563EB] bg-[#2563EB]/6'
                    : 'border-neutral-200 text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                추천 {post.likes}
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] tabular-nums">
                <MessageSquare className="w-3.5 h-3.5" />
                댓글 {post.comments.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmark(post.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold border rounded-lg transition-colors cursor-pointer ${
                post.isBookmarked
                  ? 'border-[#111827] text-[#111827] bg-neutral-100'
                  : 'border-neutral-200 text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${post.isBookmarked ? 'fill-[#111827]' : ''}`} />
              {post.isBookmarked ? '저장됨' : '북마크'}
            </button>
          </div>

          {/* Comments */}
          <div className="pt-3 border-t border-neutral-100 space-y-4">
            <h3 className="text-xs font-bold text-[#111827]">
              익명 댓글 {post.comments.length}개
            </h3>
            <div className="divide-y divide-neutral-100">
              {post.comments.map((c) => (
                <div key={c.id} className="py-3 first:pt-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280]">
                    <span className="font-semibold text-[#111827]">
                      익명 · {c.authorTrack} {c.authorYears}년차
                    </span>
                    <VerifiedDentistBadge
                      isVerified
                      qualification={c.authorQualification}
                      specialistBoard={c.authorSpecialistBoard}
                    />
                    {c.isPostAuthor && (
                      <span className="font-semibold text-[#2563EB]">작성자</span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{c.authorRegion}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.createdAt}</span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] text-[#111827] leading-relaxed">{c.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Comment Input Footer */}
        <form onSubmit={handleCommentSubmit} className="p-4 border-t border-neutral-100 bg-[#F9FAFB] shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                profile.isVerified
                  ? `익명(${profile.careerTrack} ${profile.yearsOfExperience}년차 · ${
                      profile.qualification === '전문의'
                        ? profile.specialistBoard
                          ? `${profile.specialistBoard} 전문의`
                          : '치과 전문의'
                        : '일반치과의사'
                    })으로 댓글 작성`
                  : '의사 프로필 등록 후 댓글 작성이 가능합니다.'
              }
              className="flex-1 px-3.5 py-2 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              등록
            </button>
          </div>
          {error && <p className="mt-1.5 text-xs text-[#DC2626]">{error}</p>}
          <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#64748B]">
            <Lock className="w-3 h-3 shrink-0" />
            회원 보호를 위해 개인 쪽지·연락처 교환은 지원하지 않습니다.
          </p>
        </form>
      </div>
    </div>
  );
};
