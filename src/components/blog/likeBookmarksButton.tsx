'use client';

import { useState, useEffect } from 'react';
import { Heart, Bookmark, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { api } from '~/lib/api';
import type { ApiResponse } from '~/types/api';
import type { unlikeResponse } from '~/types/blog';
import { toast } from 'react-hot-toast';

interface Props {
  postId: string;
  postSlug: string;
  initialLikes: number;
  initialViews: number;
  showBookmark?: boolean;
  showLikes?: boolean;
  variant?: 'default' | 'sidebar';
}

export default function LikeBookmarkButtons({
  postId,
  postSlug,
  initialLikes = 0,
  initialViews = 0,
  showBookmark,
  showLikes,
  variant = 'default',
 }: Props) {
  const [isMounted, setIsMounted] = useState(false);
  const [likes, setLikes] = useState<number>(initialLikes);
  const [views, setViews] = useState<number>(initialViews);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [likeLoading, setLikeLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);

  const getOrCreateUserId = () => {
    if (typeof window === 'undefined') return '';

    let uid: string | null = localStorage.getItem('user_id');

    if (!uid) {
      uid = uuidv4();
      localStorage.setItem('user_id', uid);
    }

    return uid;
  };

  const getSessionId = (): string => {
    if (typeof window === 'undefined') return '';
    
    let sessionId = sessionStorage.getItem('session_id');
    if (!sessionId) {
      sessionId = uuidv4();
      sessionStorage.setItem('session_id', sessionId);
    }
    return sessionId;
  }

  const getDeviceFingerprint = () => {
    if (typeof window === 'undefined') return '';
    
    const fingerprint = {
      userAgent: navigator.userAgent,
      language: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      cookiesEnabled: navigator.cookieEnabled,
    };
    
    return btoa(JSON.stringify(fingerprint)).substring(0, 32);
  }


  const getUserIdentifier = async () => {
    const userId = getOrCreateUserId();
    const sessionId = getSessionId();
    const fingerprint = getDeviceFingerprint();
    
    // Combine multiple identifiers for better uniqueness
    return `${userId}_${sessionId}_${fingerprint}`;
  }

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // NOTE: Views are incremented server-side when the blog post is fetched
  // (`GET /blogs/:slug`), so we intentionally do NOT increment again here.

  // Check like status and initialize user ID on mount
  useEffect(() => {
    const initializeUserData = async () => {
      try {
        // Initialize user ID
        const uid = getOrCreateUserId();
        setUserId(uid);

        // Check like status from API
        const identifier = await getUserIdentifier();
        const likeStatus = await api.checkLikeStatus(postId, identifier);
        
        if (likeStatus.success) {
          setIsLiked(likeStatus.data.hasLiked);
          setLikes(likeStatus.data.likes);
        }

        // Check bookmarks from localStorage
        const bookmarkedPosts: string[] = JSON.parse(localStorage.getItem('bookmarked_posts') ?? '[]') as string[];
        setIsBookmarked(bookmarkedPosts.includes(postSlug));
      } catch (error) {
        console.error('Failed to initialize user data:', error);
        
        // Fallback to localStorage for likes
        const likedPosts: string[] = JSON.parse(localStorage.getItem('liked_posts') ?? '[]') as string[];
        setIsLiked(likedPosts.includes(postSlug));
      }
    };

    initializeUserData().catch((err) => {
      console.error('Initialization error:', err);
    });
  }, [postId, postSlug]);

  const handleLike = async () => {
    if (isLiked || likeLoading) return;

    try {
      setLikeLoading(true);
      
      // Get user identifier
      const identifier = await getUserIdentifier();
      
      // Optimistic UI update
      setLikes(prev => prev + 1);
      setIsLiked(true);
      
      // Save to localStorage as backup
      const likedPosts: string[] = JSON.parse(localStorage.getItem('liked_posts') ?? '[]') as string[];
      localStorage.setItem('liked_posts', JSON.stringify([...likedPosts, postSlug]));
      
      // Call API to like the post
      const result = await api.likeBlogPost(postId, identifier);
      
      if (!result.success) {
        // Rollback on error
        setLikes(prev => prev - 1);
        setIsLiked(false);
        
        const updatedLikes = likedPosts.filter((slug: string) => slug !== postSlug);
        localStorage.setItem('liked_posts', JSON.stringify(updatedLikes));
        
        toast.error(result.message ?? 'Failed to like post');
      } else {
        // Update with actual data from server
        setLikes(result.data.likes);
        toast.success('Post liked!');
      }
    } catch (error) {
      console.error('Like error:', error);
      toast.error((error as Error).message ?? 'Failed to like post');
      
      // Rollback
      setLikes(prev => prev - 1);
      setIsLiked(false);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleUnlike = async () => {
    if (!isLiked || likeLoading) return;

    try {
      setLikeLoading(true);
      
      // Get user identifier
      const identifier = await getUserIdentifier();
      
      // Optimistic UI update
      setLikes(prev => Math.max(0, prev - 1));
      setIsLiked(false);
      
      // Remove from localStorage
      const likedPosts: string[] = JSON.parse(localStorage.getItem('liked_posts') ?? '[]') as string[];
      const updatedLikes = likedPosts.filter((slug: string) => slug !== postSlug);
      localStorage.setItem('liked_posts', JSON.stringify(updatedLikes));
      
      // Call API to unlike the post
      const result: ApiResponse<unlikeResponse> = await api.unlikeBlogPost(postId, identifier);
      
      if (!result.success) {
        // Rollback on error
        setLikes(prev => prev + 1);
        setIsLiked(true);
        localStorage.setItem('liked_posts', JSON.stringify([...updatedLikes, postSlug]));
        
        toast.error(result.message ?? 'Failed to unlike post');
      } else {
        // Update with actual data from server
        setLikes(result.data.likes);
        toast.success('Post unliked');
      }
    } catch (error) {
      console.error('Unlike error:', error);
      toast.error((error as Error).message ?? 'Failed to unlike post');
      
      // Rollback
      setLikes(prev => prev + 1);
      setIsLiked(true);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleBookmark = () => {
    const bookmarkedPosts = JSON.parse(localStorage.getItem('bookmarked_posts') ?? '[]') as string[];
    let newBookmarks;

    if (isBookmarked) {
      newBookmarks = bookmarkedPosts.filter((slug: string) => slug !== postSlug);
      toast.success('Removed from bookmarks');
    } else {
      newBookmarks = [...bookmarkedPosts, postSlug];
      toast.success('Saved to bookmarks');
    }

    localStorage.setItem('bookmarked_posts', JSON.stringify(newBookmarks));
    setIsBookmarked(!isBookmarked);
  };

  const handleToggleLike = () => {
    if (isLiked) {
      handleUnlike().then().catch((err) => {
        console.error('Unlike error:', err);
      });
    } else {
      handleLike().catch((err) => {
        console.error('Like error:', err);
      });
    }
  };

  if (!isMounted) {
    return (
      <div className="flex gap-3 opacity-60">
        <div className="ink-badge" style={{ width: '6rem', height: '2.5rem' }} />
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className="flex flex-col items-center gap-3">
        <button
          onClick={handleToggleLike}
          disabled={likeLoading}
          className={`ink-icon-btn${isLiked ? ' is-on' : ''}`}
          aria-label={isLiked ? 'Unlike this post' : 'Like this post'}
        >
          {likeLoading ? (
            <Loader2 className="w-5 h-5 ink-spin" />
          ) : (
            <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
          )}
        </button>

        <button
          onClick={handleBookmark}
          className={`ink-icon-btn${isBookmarked ? ' is-on' : ''}`}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
        >
          <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="ink-badge">{views.toLocaleString()} views</span>

      <button
        onClick={handleToggleLike}
        disabled={likeLoading}
        className={`lab-btn ${isLiked ? 'lab-btn-accent' : 'lab-btn-ghost'} disabled:opacity-70`}
        aria-label={isLiked ? 'Unlike this post' : 'Like this post'}
      >
        {likeLoading ? (
          <Loader2 className="w-4 h-4 ink-spin" />
        ) : (
          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
        )}
        {showLikes ? (
          <span>
            {likes.toLocaleString()} {likes === 1 ? 'Like' : 'Likes'}
          </span>
        ) : (
          <span>{isLiked ? 'Liked' : 'Like'}</span>
        )}
      </button>

      {showBookmark && (
        <button
          onClick={handleBookmark}
          className={`lab-btn ${isBookmarked ? 'lab-btn-accent' : 'lab-btn-ghost'}`}
          aria-label={isBookmarked ? 'Remove from bookmarks' : 'Save to bookmarks'}
        >
          <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
          <span>{isBookmarked ? 'Saved' : 'Save'}</span>
        </button>
      )}
    </div>
  );
}