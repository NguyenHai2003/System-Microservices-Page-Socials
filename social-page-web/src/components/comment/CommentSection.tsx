import React, { useEffect, useState } from 'react'
import { Edit, Trash2 } from 'lucide-react'
import { CommentResponse, CommentRequest } from '~/types/comment'
import { useAppSelector } from '~/hooks/redux'
import { createComment, createReplyComment, updateComment, deleteComment } from '~/api/apiComment'
import { ReactionType } from '~/types/reaction'
import { apiReactToComment } from '~/api/apiReaction'
import formatTimeAgo from '~/utils/formatTime'
import ReactionCommentDetails from '../reaction/ReactionCommentDetails'
import { reactionEmoji } from '~/constance/reactionTypes'

interface CommentSectionProps {
  comments: CommentResponse[]
  postId: number
  showCommentInput: boolean
  commentCount: number // Thêm prop để nhận tổng số comment
  onCommentAdded?: (comment: CommentResponse) => void
  onReplyAdded?: (reply: CommentResponse) => void
  onCommentUpdated?: (comment: CommentResponse) => void
  onCommentDeleted?: (commentId: number) => void
}

const CommentSection: React.FC<CommentSectionProps> = ({
  comments,
  postId,
  showCommentInput,
  commentCount, // Nhận prop mới
  onCommentAdded,
  onReplyAdded,
  onCommentUpdated,
  onCommentDeleted
}) => {
  const { accessToken, userData } = useAppSelector((state) => state.user)
  const [showAllComments, setShowAllComments] = useState(false)
  const [replyingTo, setReplyingTo] = useState<number | null>(null)
  const [editingComment, setEditingComment] = useState<number | null>(null)
  const [showReplies, setShowReplies] = useState<Record<number, boolean>>({})
  const [newComment, setNewComment] = useState('')
  const [newReplies, setNewReplies] = useState<Record<number, string>>({})
  const [editContent, setEditContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [showReactionsPicker, setShowReactionsPicker] = useState<Record<number, boolean>>({})
  const [hoverTimer, setHoverTimer] = useState<Record<number, ReturnType<typeof setTimeout> | undefined>>({})
  const [localComments, setLocalComments] = useState<CommentResponse[]>(comments)
  const [activeReactionCommentId, setActiveReactionCommentId] = useState<number | null>(null)

  const defaultCommentCount = 5
  const commentsToDisplay = showAllComments ? localComments : localComments.slice(0, defaultCommentCount)

  useEffect(() => {
    if (comments.length !== localComments.length) {
      setLocalComments(comments)
    }
  }, [comments])

  const handleSendComment = async () => {
    if (!newComment.trim()) return
    setLoading(true)
    try {
      const commentReq: CommentRequest = { content: newComment }
      const newCommentRes = await createComment(postId, commentReq, accessToken || '')

      const fullComment = {
        ...newCommentRes,
        authorName: userData?.fullName || 'Bạn',
        authorAvatarUrl: userData?.avatarUrl || ''
      }

      onCommentAdded?.(fullComment)
      setNewComment('')
    } catch (err) {
      console.error('Lỗi khi gửi bình luận:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSendReply = async (parentCommentId: number) => {
    const content = newReplies[parentCommentId]?.trim()
    if (!content) return
    setLoading(true)
    try {
      const replyReq: CommentRequest = { content }
      const newReplyRes = await createReplyComment(parentCommentId, replyReq, accessToken || '')

      const fullReply = {
        ...newReplyRes,
        authorName: userData?.fullName || 'Bạn',
        authorAvatarUrl: userData?.avatarUrl || ''
      }

      setLocalComments((prev) =>
        prev.map((c) => (c.commentId === parentCommentId ? { ...c, replies: [...(c.replies || []), fullReply] } : c))
      )
      onReplyAdded?.(fullReply)

      setNewReplies((prev) => ({ ...prev, [parentCommentId]: '' }))
      setReplyingTo(null)
    } catch (err) {
      console.error('Lỗi khi gửi reply:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateComment = async (commentId: number) => {
    if (!editContent.trim()) return
    setLoading(true)
    try {
      const commentReq: CommentRequest = { content: editContent }
      const updatedComment = await updateComment(commentId, commentReq, accessToken || '')

      // Cập nhật localComments
      setLocalComments((prev) =>
        prev.map((c) =>
          c.commentId === commentId
            ? { ...c, content: updatedComment.content, updatedAt: updatedComment.updatedAt }
            : {
                ...c,
                replies: c.replies?.map((r) =>
                  r.commentId === commentId
                    ? { ...r, content: updatedComment.content, updatedAt: updatedComment.updatedAt }
                    : r
                )
              }
        )
      )

      onCommentUpdated?.(updatedComment)
      setEditingComment(null)
      setEditContent('')
    } catch (err) {
      console.error('Lỗi khi cập nhật bình luận:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('Bạn có chắc muốn xóa bình luận này?')) return
    setLoading(true)
    try {
      await deleteComment(commentId, accessToken || '')

      // Cập nhật localComments
      setLocalComments((prev) =>
        prev
          .filter((c) => c.commentId !== commentId) // Xóa bình luận cha
          .map((c) => ({
            ...c,
            replies: c.replies?.filter((r) => r.commentId !== commentId) // Xóa bình luận con
          }))
      )

      onCommentDeleted?.(commentId)
    } catch (err) {
      console.error('Lỗi khi xóa bình luận:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleReactToComment = async (commentId: number, type: ReactionType) => {
    try {
      await apiReactToComment(commentId, type, accessToken || '')
      setLocalComments((prev) =>
        prev.map((c) =>
          c.commentId === commentId
            ? { ...c, reactionCount: (c.reactionCount || 0) + 1 }
            : {
                ...c,
                replies: c.replies?.map((r) =>
                  r.commentId === commentId ? { ...r, reactionCount: (r.reactionCount || 0) + 1 } : r
                )
              }
        )
      )
      setShowReactionsPicker((prev) => ({ ...prev, [commentId]: false }))
    } catch (err) {
      console.error('Lỗi khi gửi reaction:', err)
    }
  }

  const isCommentOwner = (comment: CommentResponse) => userData?.userId === comment.userId

  return (
    <div className='mt-4 pt-4 border-t border-pink-100'>
      {showCommentInput && (
        <div className='mb-4'>
          <textarea
            placeholder='Viết bình luận...'
            className='w-full rounded border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-pink-400'
            rows={2}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <div className='flex justify-end mt-2 gap-2 text-sm'>
            <button
              disabled={loading}
              onClick={handleSendComment}
              className='bg-pink-500 hover:bg-pink-600 text-white px-4 py-1 rounded disabled:opacity-50'
            >
              Gửi
            </button>
            <button onClick={() => setNewComment('')} className='text-gray-500 hover:underline'>
              Hủy
            </button>
          </div>
        </div>
      )}
      <h5 className='font-semibold text-gray-800 mb-3'>Bình luận ({commentCount})</h5> {/* Sử dụng commentCount */}
      <div className='space-y-6'>
        {commentsToDisplay.map((comment) => (
          <div key={comment.commentId} className='flex items-start gap-3 relative'>
            <img src={comment.authorAvatarUrl} alt={comment.authorName} className='w-8 h-8 rounded-full object-cover' />
            <div className='flex-1'>
              {editingComment === comment.commentId ? (
                <div className='mb-2'>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className='w-full rounded-lg border px-3 py-2 text-sm resize-none'
                    rows={2}
                  />
                  <div className='flex gap-2 mt-1'>
                    <button
                      disabled={loading}
                      onClick={() => handleUpdateComment(comment.commentId)}
                      className='bg-pink-500 hover:bg-pink-600 text-white px-3 py-1 rounded-md text-sm disabled:opacity-50'
                    >
                      Lưu
                    </button>
                    <button onClick={() => setEditingComment(null)} className='text-gray-500 text-sm hover:underline'>
                      Hủy
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className='bg-gray-100 rounded-xl px-4 py-2'>
                    <div className='flex items-center gap-2'>
                      <p className='font-medium text-gray-900 text-sm'>{comment.authorName}</p>
                      <span className='text-gray-500 text-xs'>{formatTimeAgo(comment.createdAt)}</span>
                    </div>
                    <p className='text-gray-700 text-sm'>{comment.content}</p>
                  </div>
                  <div className='flex items-center gap-4 mt-1 text-xs text-gray-500'>
                    <div
                      className='relative'
                      onMouseEnter={() => {
                        if (hoverTimer[comment.commentId]) clearTimeout(hoverTimer[comment.commentId])
                        setShowReactionsPicker((prev) => ({ ...prev, [comment.commentId]: true }))
                      }}
                      onMouseLeave={() => {
                        const timer = setTimeout(() => {
                          setShowReactionsPicker((prev) => ({ ...prev, [comment.commentId]: false }))
                        }, 300)
                        setHoverTimer((prev) => ({ ...prev, [comment.commentId]: timer }))
                      }}
                    >
                      <div className='flex items-center gap-1'>
                        {/* Nút Like - chỉ để react */}
                        <button
                          className='hover:text-pink-600 transition'
                          onClick={() => handleReactToComment(comment.commentId, 'LIKE' as ReactionType)} // ví dụ LIKE
                        >
                          Thích
                        </button>

                        {/* Click vào số lượng để mở chi tiết */}
                        <span
                          className='cursor-pointer hover:underline'
                          onClick={() => setActiveReactionCommentId(comment.commentId)}
                        >
                          ({comment.reactionCount})
                        </span>

                        {/* Popup chi tiết reaction */}
                        {activeReactionCommentId === comment.commentId && (
                          <ReactionCommentDetails
                            commentId={comment.commentId}
                            commentContent={comment.content}
                            authorAvatarUrl={comment.authorAvatarUrl}
                            authorName={comment.authorName}
                            token={accessToken || ''}
                            onClose={() => setActiveReactionCommentId(null)}
                          />
                        )}
                      </div>
                    </div>
                    <button onClick={() => setReplyingTo(comment.commentId)} className='hover:text-pink-600 transition'>
                      Trả lời ({comment.replies?.length ?? 0})
                    </button>

                    {isCommentOwner(comment) && (
                      <>
                        <button
                          onClick={() => {
                            setEditingComment(comment.commentId)
                            setEditContent(comment.content)
                          }}
                          className='hover:text-pink-600 transition'
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment.commentId)}
                          className='hover:text-pink-600 transition'
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}

              {replyingTo === comment.commentId && (
                <div className='mt-2 ml-4'>
                  <textarea
                    value={newReplies[comment.commentId] || ''}
                    onChange={(e) => setNewReplies((prev) => ({ ...prev, [comment.commentId]: e.target.value }))}
                    placeholder='Trả lời bình luận này...'
                    className='w-full rounded-lg border px-3 py-2 text-sm resize-none'
                    rows={2}
                  />
                  <div className='flex gap-2 mt-1'>
                    <button
                      disabled={loading}
                      onClick={() => handleSendReply(comment.commentId)}
                      className='bg-pink-500 hover:bg-pink-600 text-white px-3 py-1 rounded-md text-sm disabled:opacity-50'
                    >
                      Gửi
                    </button>
                    <button onClick={() => setReplyingTo(null)} className='text-gray-500 text-sm hover:underline'>
                      Hủy
                    </button>
                  </div>
                </div>
              )}

              {Array.isArray(comment.replies) && comment.replies.length > 0 && (
                <div className='ml-4 mt-2'>
                  {showReplies[comment.commentId] ? (
                    <>
                      {comment.replies.map((reply) => (
                        <div key={reply.commentId} className='flex items-start gap-3 mt-2'>
                          <img
                            src={reply.authorAvatarUrl}
                            alt={reply.authorName}
                            className='w-6 h-6 rounded-full object-cover'
                          />
                          <div className='flex-1'>
                            {editingComment === reply.commentId ? (
                              <div className='mb-2'>
                                <textarea
                                  value={editContent}
                                  onChange={(e) => setEditContent(e.target.value)}
                                  className='w-full rounded-lg border px-3 py-2 text-sm resize-none'
                                  rows={2}
                                />
                                <div className='flex gap-2 mt-1'>
                                  <button
                                    disabled={loading}
                                    onClick={() => handleUpdateComment(reply.commentId)}
                                    className='bg-pink-500 hover:bg-pink-600 text-white px-3 py-1 rounded-md text-sm disabled:opacity-50'
                                  >
                                    Lưu
                                  </button>
                                  <button
                                    onClick={() => setEditingComment(null)}
                                    className='text-gray-500 text-sm hover:underline'
                                  >
                                    Hủy
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className='bg-gray-50 rounded-xl px-3 py-1'>
                                  <div className='flex items-center gap-2'>
                                    <p className='font-medium text-gray-900 text-xs'>{reply.authorName}</p>
                                    <span className='text-gray-500 text-[11px]'>{formatTimeAgo(reply.createdAt)}</span>
                                  </div>
                                  <p className='text-gray-700 text-xs'>{reply.content}</p>
                                </div>
                                <div className='flex items-center gap-3 mt-1 text-xs text-gray-500'>
                                  <div
                                    className='relative'
                                    onMouseEnter={() => {
                                      if (hoverTimer[reply.commentId]) clearTimeout(hoverTimer[reply.commentId])
                                      setShowReactionsPicker((prev) => ({ ...prev, [reply.commentId]: true }))
                                    }}
                                    onMouseLeave={() => {
                                      const timer = setTimeout(() => {
                                        setShowReactionsPicker((prev) => ({ ...prev, [reply.commentId]: false }))
                                      }, 300)
                                      setHoverTimer((prev) => ({ ...prev, [reply.commentId]: timer }))
                                    }}
                                  >
                                    <button className='hover:text-pink-600 transition'>
                                      Thích ({reply.reactionCount})
                                    </button>
                                    {showReactionsPicker[reply.commentId] && (
                                      <div className='absolute bottom-full left-0 mb-2 flex gap-2 p-2 bg-white shadow-md rounded-xl border border-gray-200 z-50'>
                                        {reactionEmoji.map((reaction) => (
                                          <button
                                            key={reaction.type}
                                            onClick={() => handleReactToComment(reply.commentId, reaction.type)}
                                            className='text-2xl hover:scale-110 transition-transform duration-150'
                                          >
                                            {reaction.label}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  {isCommentOwner(reply) && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setEditingComment(reply.commentId)
                                          setEditContent(reply.content)
                                        }}
                                        className='hover:text-pink-600 transition'
                                      >
                                        <Edit size={14} />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteComment(reply.commentId)}
                                        className='hover:text-pink-600 transition'
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={() => setShowReplies((prev) => ({ ...prev, [comment.commentId]: false }))}
                        className='mt-2 text-pink-600 hover:text-pink-800 font-medium text-sm'
                      >
                        Ẩn bớt câu trả lời
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setShowReplies((prev) => ({ ...prev, [comment.commentId]: true }))}
                      className='mt-2 text-pink-600 hover:text-pink-800 font-medium text-sm'
                    >
                      Xem {comment.replies.length} câu trả lời
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {commentCount > defaultCommentCount &&
        !showAllComments && ( // Sử dụng commentCount để kiểm tra
          <button
            onClick={() => setShowAllComments(true)} // Chỉ cần set showAllComments, không gọi API
            className='mt-3 text-pink-600 hover:text-pink-800 font-medium text-sm'
          >
            Xem tất cả ({commentCount} bình luận)
          </button>
        )}
    </div>
  )
}

export default CommentSection
