import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Bookmark, Clock, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios'; // For actions if needed

export default function RecipeCard({ recipe }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [likes, setLikes] = useState(recipe.likes_count || 0);
    const [hasLiked, setHasLiked] = useState(false);
    const [hasBookmarked, setHasBookmarked] = useState(false);

    // Mock natural heights for Pinterest masonry look if image aspect isn't provided
    const imageHashes = ['w-full aspect-[4/5]', 'w-full aspect-square', 'w-full aspect-[3/4]', 'w-full aspect-[4/3]'];
    const aspectClass = imageHashes[(recipe.id || 0) % imageHashes.length];

    useEffect(() => {
        if (user) {
            setHasLiked(false);
            setHasBookmarked(false);
        }
    }, [recipe.id, user]);

    const handleLike = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            navigate('/login');
            return;
        }

        if (hasLiked) {
            setLikes(l => l - 1);
            setHasLiked(false);
        } else {
            setLikes(l => l + 1);
            setHasLiked(true);
        }
    };

    const handleBookmark = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            navigate('/login');
            return;
        }
        setHasBookmarked(!hasBookmarked);
    };

    return (
        <Link
            to={`/recipe/${recipe.id}`}
            className="group flex flex-col bg-white dark:bg-[#1E293B] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 dark:border-slate-800 hover:-translate-y-2 active:scale-[0.98]"
        >
            <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 ${aspectClass}`}>
                <img
                    src={recipe.image_url || recipe.image || `https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80`}
                    alt={recipe.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Image Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {/* Top Action Buttons (on hover) */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-2 group-hover:translate-x-0">
                    <button
                        onClick={handleBookmark}
                        className={`p-2.5 rounded-full backdrop-blur-md shadow-sm transition-all hover:scale-110 active:scale-95 ${hasBookmarked ? 'bg-green-500 text-white' : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'}`}
                    >
                        <Bookmark className="h-4 w-4" fill={hasBookmarked ? "currentColor" : "none"} />
                    </button>
                    <button
                        onClick={handleLike}
                        className={`p-2.5 rounded-full backdrop-blur-md shadow-sm transition-all hover:scale-110 active:scale-95 ${hasLiked ? 'bg-rose-500 text-white' : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'}`}
                    >
                        <Heart className="h-4 w-4" fill={hasLiked ? "currentColor" : "none"} />
                    </button>
                </div>

                {/* Bottom Left Quick Info (on hover) */}
                <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-black/50 backdrop-blur-md text-white rounded-full text-xs font-semibold tracking-wide">
                        <Clock className="w-3.5 h-3.5" />
                        {recipe.time || '30 min'}
                    </span>
                </div>
            </div>

            <div className="p-5 flex flex-col flex-1">
                <h3 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9] line-clamp-2 leading-tight mb-2 group-hover:text-green-500 dark:group-hover:text-green-400 transition-colors">
                    {recipe.title}
                </h3>

                <p className="text-[#64748B] dark:text-[#94A3B8] text-sm line-clamp-2 mb-4 flex-1 leading-relaxed">
                    {recipe.description || 'A delicious, easy-to-make recipe that everyone will love. Perfect for any meal of the day.'}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-5">
                    {['Dinner', 'Healthy'].map(tag => (
                        <span key={tag} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-xs font-semibold">
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Author & Stats Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/50">
                    <div className="flex items-center gap-2.5 group/author">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 shrink-0 border border-slate-100 dark:border-slate-700">
                            <img
                                src={`https://ui-avatars.com/api/?name=${recipe.author?.name || 'Chef'}&background=random&color=fff`}
                                alt={recipe.author?.name || 'Author'}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px] group-hover/author:text-green-500 transition-colors">
                            {recipe.author?.name || 'Community Chef'}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                        <span className="text-sm font-medium">{likes}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
