import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { doc, getDoc, addDoc, updateDoc, collection, serverTimestamp } from 'firebase/firestore';
import { 
  Save, 
  Eye, 
  Image as ImageIcon, 
  Tag as TagIcon, 
  ArrowLeft, 
  Check,
  AlertCircle,
  Settings
} from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import Layout from '../components/Layout';
import ReactMarkdown from 'react-markdown';

const Editor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, profile, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [isFeatured, setIsFeatured] = useState(false);
  
  const [isPreview, setIsPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/');
      return;
    }

    const fetchPost = async () => {
      if (!id) return;
      try {
        const docSnap = await getDoc(doc(db, 'posts', id));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setTitle(data.title);
          setContent(data.content);
          setExcerpt(data.excerpt || '');
          setFeaturedImageUrl(data.featuredImageUrl || '');
          setTags(data.tags || []);
          setStatus(data.status);
          setIsFeatured(data.isFeatured || false);
        }
      } catch (err) {
        console.error('Error fetching post:', err);
        setError('Failed to load post data.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, isAdmin, authLoading, navigate]);

  const handleSave = async () => {
    if (!user || !title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }

    setIsSaving(true);
    setError(null);

    const postData = {
      title: title.trim(),
      content: content.trim(),
      excerpt: excerpt.trim() || content.trim().substring(0, 150) + '...',
      featuredImageUrl: featuredImageUrl.trim(),
      tags,
      status,
      isFeatured,
      updatedAt: serverTimestamp(),
    };

    try {
      if (id) {
        await updateDoc(doc(db, 'posts', id), postData);
      } else {
        await addDoc(collection(db, 'posts'), {
          ...postData,
          authorId: user.uid,
          authorName: profile?.displayName || user.displayName || 'Anonymous',
          createdAt: serverTimestamp(),
        });
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('Error saving post:', err);
      setError('Failed to save post. Please check your permissions.');
    } finally {
      setIsSaving(false);
    }
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#137fec]"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Editor Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {id ? 'Edit Publication' : 'New Publication'}
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsPreview(!isPreview)}
              className="inline-flex items-center px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 transition-all"
            >
              {isPreview ? <Edit3 className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
              {isPreview ? 'Back to Editor' : 'Preview'}
            </button>
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center px-6 py-2 bg-[#137fec] text-white text-sm font-bold rounded-lg hover:bg-[#137fec]/90 transition-all shadow-lg shadow-[#137fec]/20 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {id ? 'Update Post' : 'Publish Now'}
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Editor Area */}
          <div className="lg:col-span-2 space-y-6">
            {isPreview ? (
              <div className="bg-white rounded-2xl border border-slate-100 p-8 lg:p-12 shadow-sm min-h-[600px]">
                <h1 className="text-4xl font-bold text-slate-900 mb-8">{title || 'Untitled Post'}</h1>
                <div className="prose prose-slate max-w-none">
                  <ReactMarkdown>{content || '*No content yet...*'}</ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <input 
                  type="text" 
                  placeholder="Enter a compelling title..." 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-0 py-4 bg-transparent border-none text-4xl font-bold text-slate-900 placeholder:text-slate-300 focus:ring-0"
                />
                <textarea 
                  placeholder="Tell your story... (Markdown supported)" 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full min-h-[600px] px-6 py-8 bg-white border border-slate-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-[#137fec] focus:border-transparent transition-all resize-none font-mono text-slate-700"
                />
              </div>
            )}
          </div>

          {/* Sidebar Controls */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
              <div className="flex items-center space-x-2 text-slate-900 font-bold border-b border-slate-100 pb-4">
                <Settings className="w-5 h-5" />
                <span>Publishing Settings</span>
              </div>

              {/* Status Toggle */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Status</label>
                <div className="flex p-1 bg-slate-50 rounded-lg">
                  <button 
                    onClick={() => setStatus('draft')}
                    className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${status === 'draft' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Draft
                  </button>
                  <button 
                    onClick={() => setStatus('published')}
                    className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${status === 'published' ? 'bg-white text-[#137fec] shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    Published
                  </button>
                </div>
              </div>

              {/* Featured Toggle */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-700">Feature on homepage</label>
                <button 
                  onClick={() => setIsFeatured(!isFeatured)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isFeatured ? 'bg-[#137fec]' : 'bg-slate-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isFeatured ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {/* Featured Image */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Featured Image URL</label>
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="url" 
                    placeholder="https://..." 
                    value={featuredImageUrl}
                    onChange={(e) => setFeaturedImageUrl(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#137fec] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Excerpt (Summary)</label>
                <textarea 
                  placeholder="Short summary for the card..." 
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#137fec] focus:border-transparent transition-all resize-none h-24"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Tags</label>
                <div className="relative mb-3">
                  <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Press Enter to add..." 
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={addTag}
                    className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#137fec] focus:border-transparent transition-all"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <span key={tag} className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#137fec]/10 text-[#137fec] text-xs font-bold">
                      {tag}
                      <button onClick={() => removeTag(tag)} className="ml-1.5 hover:text-[#137fec]/70">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

import { Edit3 } from 'lucide-react';
export default Editor;
