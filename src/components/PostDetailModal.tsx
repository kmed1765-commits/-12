import React, { useState } from 'react';
import { X, ThumbsUp, MessageSquare, Bookmark, Check } from 'lucide-react';
import { CommunityPost, DentistProfile } from '../types';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white border border-neutral-200 rounded-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <span className="font-semibold text-[#1D4ED8]">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>익명</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#18181B]">
              {post.authorTrack} {post.authorYears}년차
            </span>
            <span aria-hidden="true">·</span>
            <span>{post.authorRegion}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="게시글 닫기"
            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div>
            <h2 id="post-detail-title" className="text-lg sm:text-xl font-bold text-[#18181B] leading-snug">
              {post.title}
            </h2>
            <div className="mt-2 flex items-center gap-3 text-xs text-[#94A3B8] tabular-nums">
              <span>{post.createdAt}</span>
              <span aria-hidden="true">·</span>
              <span>조회 {post.views.toLocaleString()}</span>
            </div>
          </div>

          <div className="text-sm sm:text-[15px] text-[#18181B] leading-relaxed whitespace-pre-line">
            {post.content}
          </div>

          {/* Embedded Poll */}
          {post.poll && (
            <div className="p-4 bg-[#F8F9FA] border border-neutral-200 rounded-md space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#18181B]">{post.poll.question}</p>
                <span className="text-xs text-[#64748B] tabular-nums">{totalVotes}명 참여</span>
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
                      className={`relative w-full text-left px-3.5 py-2.5 border rounded-md overflow-hidden transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#1D4ED8] bg-white'
                          : 'border-neutral-200 bg-white hover:border-neutral-300'
                      }`}
                    >
                      <div
                        className={`absolute inset-y-0 left-0 transition-all ${
                          isSelected ? 'bg-[#1D4ED8]/10' : 'bg-neutral-100'
                        }`}
                        style={{ width: `${post.poll?.votedOptionId ? pct : 0}%` }}
                      />
                      <div className="relative flex items-center justify-between gap-2 text-xs">
                        <span className={`font-medium ${isSelected ? 'text-[#1D4ED8] font-semibold' : 'text-[#18181B]'}`}>
                          {isSelected && <Check className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />}
                          {opt.label}
                        </span>
                        {post.poll?.votedOptionId && (
                          <span className="font-mono font-semibold text-[#18181B] tabular-nums shrink-0">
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
          <div className="flex items-center justify-between pt-3 border-t border-neutral-200">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleLike(post.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-md transition-colors cursor-pointer tabular-nums ${
                  post.isLiked
                    ? 'border-[#1D4ED8] text-[#1D4ED8] bg-[#1D4ED8]/5'
                    : 'border-neutral-200 text-[#64748B] hover:text-[#18181B]'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                추천 {post.likes}
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B] tabular-nums">
                <MessageSquare className="w-3.5 h-3.5" />
                댓글 {post.comments.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmark(post.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-md cursor-pointer ${
                post.isBookmarked
                  ? 'border-[#18181B] text-[#18181B] bg-neutral-100'
                  : 'border-neutral-200 text-[#64748B] hover:text-[#18181B]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {post.isBookmarked ? '저장됨' : '북마크'}
            </button>
          </div>

          {/* Comments */}
          <div className="pt-2 border-t border-neutral-200 space-y-4">
            <h3 className="text-xs font-bold text-[#18181B]">
              익명 댓글 {post.comments.length}개
            </h3>
            <div className="divide-y divide-neutral-100">
              {post.comments.map((c) => (
                <div key={c.id} className="py-3 first:pt-0">
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#18181B]">
                      익명 · {c.authorTrack} {c.authorYears}년차
                    </span>
                    {c.isPostAuthor && (
                      <span className="font-semibold text-[#1D4ED8]">작성자</span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{c.authorRegion}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.createdAt}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#18181B] leading-relaxed">{c.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Comment Input Footer */}
        <form onSubmit={handleCommentSubmit} className="p-4 border-t border-neutral-200 bg-[#F8F9FA] shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                profile.isVerified
                  ? `익명(${profile.careerTrack} ${profile.yearsOfExperience}년차)으로 댓글 작성`
                  : '치과의사 면허인증 후 댓글 작성이 가능합니다.'
              }
              className="flex-1 px-3 py-2 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:border-[#1D4ED8]"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              등록
            </button>
          </div>
          {error && <p className="mt-1.5 text-xs text-[#DC2626]">{error}</p>}
        </form>
      </div>
    </div>
  );
};
