import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Post } from '../types';
import PostCard from '../components/PostCard';
import { ArrowRight, Sparkles } from 'lucide-react';

const Home: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [featuredPost, setFeaturedPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'posts'),
      where('status', '==', 'published'),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      
      setPosts(postsData);
      
      const featured = postsData.find(p => p.isFeatured) || postsData[0];
      setFeaturedPost(featured || null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#137fec]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section>
        <div className="flex items-center space-x-2 mb-6">
          <Sparkles className="w-5 h-5 text-[#137fec]" />
          <span className="text-sm font-bold uppercase tracking-widest text-slate-400">Featured Insight</span>
        </div>
        {featuredPost ? (
          <PostCard post={featuredPost} featured />
        ) : (
          <div className="bg-slate-100 rounded-2xl h-[400px] flex items-center justify-center text-slate-400 italic">
            No posts available yet.
          </div>
        )}
      </section>

      {/* Recent Insights Grid */}
      <section>
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Recent Insights</h2>
            <p className="text-slate-500 mt-1">Discover the latest thoughts and perspectives from our community.</p>
          </div>
          <button className="hidden sm:flex items-center text-sm font-bold text-[#137fec] hover:underline transition-all">
            View all <ArrowRight className="ml-1 w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.filter(p => p.id !== featuredPost?.id).map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
        
        {posts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-400">The publication is currently empty. Check back soon!</p>
          </div>
        )}
      </section>

      {/* Newsletter / CTA */}
      <section className="bg-[#137fec] rounded-3xl p-8 lg:p-16 text-white overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Stay ahead of the curve</h2>
          <p className="text-white/80 text-lg mb-8">Join 10,000+ readers and get our weekly insights delivered straight to your inbox.</p>
          <form className="flex flex-col sm:flex-row gap-4">
            <input 
              type="email" 
              placeholder="your@email.com" 
              className="flex-1 px-6 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-white/50 placeholder:text-white/50"
            />
            <button className="px-8 py-4 bg-white text-[#137fec] font-bold rounded-xl hover:bg-slate-100 transition-all shadow-lg">
              Subscribe
            </button>
          </form>
        </div>
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute right-20 top-0 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
      </section>
    </div>
  );
};

export default Home;
