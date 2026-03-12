import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, User, Tag } from 'lucide-react';
import { Post } from '../types';

interface PostCardProps {
  post: Post;
  featured?: boolean;
}

const PostCard: React.FC<PostCardProps> = ({ post, featured = false }) => {
  const date = post.createdAt.toDate();

  if (featured) {
    return (
      <Link to={`/post/${post.id}`} className="group relative block overflow-hidden rounded-2xl bg-white shadow-md transition-all hover:shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="aspect-[16/9] lg:aspect-auto h-full overflow-hidden">
            <img 
              src={post.featuredImageUrl || `https://picsum.photos/seed/${post.id}/800/600`} 
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col justify-center p-8 lg:p-12">
            <div className="mb-4 flex items-center space-x-2">
              <span className="inline-flex items-center rounded-full bg-[#137fec]/10 px-3 py-1 text-xs font-semibold text-[#137fec]">
                Featured
              </span>
              {post.tags.slice(0, 1).map(tag => (
                <span key={tag} className="text-xs font-medium text-slate-500">#{tag}</span>
              ))}
            </div>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-slate-900 lg:text-4xl group-hover:text-[#137fec] transition-colors line-clamp-2">
              {post.title}
            </h2>
            <p className="mb-6 text-lg text-slate-600 line-clamp-3">
              {post.excerpt}
            </p>
            <div className="flex items-center space-x-4 text-sm text-slate-500">
              <div className="flex items-center">
                <User className="mr-1.5 h-4 w-4" />
                {post.authorName}
              </div>
              <div className="flex items-center">
                <Calendar className="mr-1.5 h-4 w-4" />
                {format(date, 'MMM d, yyyy')}
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/post/${post.id}`} className="group flex flex-col overflow-hidden rounded-xl bg-white border border-slate-200 transition-all hover:shadow-lg hover:border-[#137fec]/30">
      <div className="aspect-[16/9] overflow-hidden">
        <img 
          src={post.featuredImageUrl || `https://picsum.photos/seed/${post.id}/600/400`} 
          alt={post.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {post.tags.slice(0, 2).map(tag => (
            <span key={tag} className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {tag}
            </span>
          ))}
        </div>
        <h3 className="mb-2 text-xl font-bold leading-tight text-slate-900 group-hover:text-[#137fec] transition-colors line-clamp-2">
          {post.title}
        </h3>
        <p className="mb-4 text-sm text-slate-600 line-clamp-2 flex-1">
          {post.excerpt}
        </p>
        <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-100">
          <span className="font-medium">{post.authorName}</span>
          <span>{format(date, 'MMM d, yyyy')}</span>
        </div>
      </div>
    </Link>
  );
};

export default PostCard;
