import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal, Clock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/helpers';

export default function FeedPost({ recipe, onCommentClick }) {
    const { user } = useAuth();
    const [likes, setLikes] = useState(recipe.likes_count || 0);
    const [hasLiked, setHasLiked] = useState(false);
    const [hasSaved, setHasSaved] = useState(false);
    const [authorName, setAuthorName] = useState('Chef');

    useEffect(() => {
        if (recipe.users?.name) {
            setAuthorName(recipe.users.name);
        } else if (recipe.profiles?.name) {
            setAuthorName(recipe.profiles.name);
        } else if (recipe.user_id) {
            setAuthorName('Chef ' + String(recipe.user_id).substring(0, 4));
        }
    }, [recipe, user]);

    const handleLike = async () => {
        if (!user) return alert("Please login to like recipes");

        if (hasLiked) {
            setLikes(l => l - 1);
            setHasLiked(false);
        } else {
            setLikes(l => l + 1);
            setHasLiked(true);
        }
    };

    const handleSave = async () => {
        if (!user) return alert("Please login to save recipes");

        if (hasSaved) {
            setHasSaved(false);
        } else {
            setHasSaved(true);
        }
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: recipe.title,
                text: 'Check out this amazing recipe!',
                url: window.location.origin + `/recipe/${recipe.id}`,
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(window.location.origin + `/recipe/${recipe.id}`);
            alert("Link copied to clipboard!");
        }
    };

    return (
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 sm:rounded-[4px] overflow-hidden sm:shadow-sm sm:hover:shadow-md transition-shadow duration-300">

            {/* Post Header */}
            <div className="flex items-center justify-between p-4">
                <Link to={`/profile/${recipe.user_id}`} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-brand-400 to-orange-400 flex items-center justify-center p-0.5">
                        <div className="h-full w-full bg-white dark:bg-slate-900 rounded-full overflow-hidden border-2 border-white dark:border-slate-900">
                            <img src={`https://ui-avatars.com/api/?name=${authorName}&background=random`} alt={authorName} loading="lazy" className="w-full h-full object-cover" />
                        </div>
                    </div>
                    <div>
                        <span className="block font-semibold text-slate-900 dark:text-white text-sm">{authorName}</span>
                        <span className="block text-xs text-slate-500">{formatDate(recipe.created_at) || 'Recently'}</span>
                    </div>
                </Link>
                <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                    <MoreHorizontal className="h-5 w-5" />
                </button>
            </div>

            {/* Post Image */}
            <div className="relative bg-black flex items-center justify-center overflow-hidden aspect-square sm:aspect-[4/5] max-h-[650px]">
                <img
                    src={recipe.image_url || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&q=80"}
                    alt={recipe.title}
                    loading="lazy"
                    className="object-cover w-full h-full"
                    onDoubleClick={handleLike}
                />
                {/* Floating Time Badge like IG Reels */}
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                    <Clock className="h-3.5 w-3.5" /> {recipe.time || '25 min'}
                </div>
            </div>

            {/* Action Bar */}
            <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleLike}
                        className={`transition-transform active:scale-90 focus:outline-none ${hasLiked ? 'text-red-500' : 'text-slate-900 dark:text-slate-100 hover:text-slate-500 dark:hover:text-slate-400'}`}
                    >
                        <Heart className="h-7 w-7" fill={hasLiked ? "currentColor" : "none"} strokeWidth={hasLiked ? 1 : 1.5} />
                    </button>

                    <button
                        onClick={() => onCommentClick(recipe)}
                        className="text-slate-900 dark:text-slate-100 hover:text-slate-500 dark:hover:text-slate-400 transition-transform active:scale-90 focus:outline-none"
                    >
                        <MessageCircle className="h-7 w-7" strokeWidth={1.5} />
                    </button>

                    <button
                        onClick={handleShare}
                        className="text-slate-900 dark:text-slate-100 hover:text-slate-500 dark:hover:text-slate-400 transition-transform active:scale-90 focus:outline-none"
                    >
                        <Share2 className="h-6 w-6" strokeWidth={1.5} />
                    </button>
                </div>

                <button
                    onClick={handleSave}
                    className={`transition-transform active:scale-90 focus:outline-none ${hasSaved ? 'text-slate-900 dark:text-white' : 'text-slate-900 dark:text-slate-100 hover:text-slate-500 dark:hover:text-slate-400'}`}
                >
                    <Bookmark className="h-7 w-7" fill={hasSaved ? "currentColor" : "none"} strokeWidth={hasSaved ? 1 : 1.5} />
                </button>
            </div>

            {/* Likes count */}
            <div className="px-4 font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                {likes.toLocaleString()} likes
            </div>

            {/* Caption / Description */}
            <div className="px-4 pb-4">
                <div className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                    <Link to={`/profile/${recipe.user_id}`} className="font-bold mr-2 hover:underline inline-block">{authorName}</Link>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{recipe.title}</span>
                    <span className="ml-1 text-slate-900 dark:text-slate-300">
                        {recipe.description || 'Check out my new recipe! Hope you all love making this as much as I did.'}
                    </span>
                    {/* Tags */}
                    <span className="block mt-1">
                        {(typeof recipe.tags === 'string' ? JSON.parse(recipe.tags) : recipe.tags || ['#homecooking', '#delicious']).map((t, i) => (
                            <span key={i} className="text-brand-700 dark:text-brand-300 text-sm hover:underline cursor-pointer mr-1.5">{t.startsWith('#') ? t : `#${t}`}</span>
                        ))}
                    </span>
                </div>

                {/* View Comments link */}
                <button
                    onClick={() => onCommentClick(recipe)}
                    className="mt-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors focus:outline-none"
                >
                    View all comments
                </button>

                {/* Inline Comment Box */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 pt-3">
                    <div className="flex-1 cursor-text" onClick={() => onCommentClick(recipe)}>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Add a comment...</p>
                    </div>
                    <button
                        className="text-brand-500 font-semibold text-sm cursor-pointer ml-2 hover:text-brand-600 dark:hover:text-brand-400 focus:outline-none"
                    >
                        Post
                    </button>
                </div>
            </div>

        </article>
    );
}
