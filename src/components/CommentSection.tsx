import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { format } from 'date-fns';
import { MessageSquare, Send, Trash2, User as UserIcon } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { Comment } from '../types';

interface CommentSectionProps {
  postId: string;
}

const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
  const { user, profile, isAdmin } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Comment[];
      setComments(commentsData);
    });

    return () => unsubscribe();
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'posts', postId, 'comments'), {
        postId,
        authorId: user.uid,
        authorName: profile?.displayName || user.displayName || 'Anonymous',
        content: newComment.trim(),
        createdAt: serverTimestamp(),
      });
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    try {
      await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  return (
    <div className="mt-12 pt-12 border-t border-slate-200">
      <div className="flex items-center space-x-2 mb-8">
        <MessageSquare className="w-6 h-6 text-[#137fec]" />
        <h3 className="text-2xl font-bold text-slate-900">Community Feedback</h3>
        <span className="text-slate-400 font-medium">({comments.length})</span>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-10">
          <div className="relative">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#137fec] focus:border-transparent transition-all resize-none min-h-[100px]"
              required
            />
            <button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
              className="absolute bottom-3 right-3 inline-flex items-center px-4 py-2 bg-[#137fec] text-white text-sm font-medium rounded-lg hover:bg-[#137fec]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Posting...' : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Post Comment
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-slate-50 rounded-xl p-6 text-center mb-10 border border-slate-200">
          <p className="text-slate-600 mb-4">Please sign in to join the conversation.</p>
          <Link to="/login" className="inline-flex items-center px-6 py-2 bg-[#137fec] text-white font-medium rounded-lg hover:bg-[#137fec]/90 transition-all">
            Sign In
          </Link>
        </div>
      )}

      <div className="space-y-6">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="flex space-x-4 group">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                  <UserIcon className="w-5 h-5" />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900">{comment.authorName}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-400">
                      {comment.createdAt ? format(comment.createdAt.toDate(), 'MMM d, h:mm a') : 'Just now'}
                    </span>
                  </div>
                  {(isAdmin || (user && user.uid === comment.authorId)) && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-slate-700 leading-relaxed">{comment.content}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-slate-400 py-8 italic">No comments yet. Be the first to share your thoughts!</p>
        )}
      </div>
    </div>
  );
};

import { Link } from 'react-router-dom';
export default CommentSection;
