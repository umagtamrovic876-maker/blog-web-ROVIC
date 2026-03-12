import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { Calendar, User, ArrowLeft, Share2, Bookmark } from 'lucide-react';
import { db } from '../firebase';
import { Post } from '../types';
import CommentSection from '../components/CommentSection';
import Layout from '../components/Layout';

const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'posts', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPost({ id: docSnap.id, ...docSnap.data() } as Post);
        }
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#137fec]"></div>
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Post not found</h2>
          <Link to="/" className="text-[#137fec] font-medium hover:underline">Return to homepage</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <article className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link to="/" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-[#137fec] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to insights
        </Link>

        {/* Header */}
        <header className="mb-12">
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map(tag => (
              <span key={tag} className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 mb-8 leading-[1.1]">
            {post.title}
          </h1>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-6 border-y border-slate-200 gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-slate-900">{post.authorName}</p>
                <div className="flex items-center text-sm text-slate-500">
                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                  {format(post.createdAt.toDate(), 'MMMM d, yyyy')}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="p-2.5 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-[#137fec] transition-all">
                <Share2 className="w-5 h-5" />
              </button>
              <button className="p-2.5 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-[#137fec] transition-all">
                <Bookmark className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.featuredImageUrl && (
          <div className="mb-12 rounded-3xl overflow-hidden shadow-lg">
            <img 
              src={post.featuredImageUrl} 
              alt={post.title} 
              className="w-full h-auto object-cover max-h-[600px]"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {/* Content */}
        <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-[#137fec] prose-img:rounded-2xl">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

        {/* Feedback Section */}
        <CommentSection postId={post.id} />
      </article>
    </Layout>
  );
};

export default PostDetail;
