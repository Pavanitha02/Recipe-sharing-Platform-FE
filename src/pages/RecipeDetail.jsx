import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    Clock, Star, Heart, Bookmark, Share2, MessageCircle,
    Users, ChefHat, PlayCircle, Loader2, Send, Edit, X, FileText, CheckCircle2, Video, Trash2
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/helpers';
import api from '../api/axios';

export default function RecipeDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    // Data State
    const [recipe, setRecipe] = useState(null);
    const [authorName, setAuthorName] = useState('Chef');
    const [comments, setComments] = useState([]);

    // Interaction State
    const [likes, setLikes] = useState(0);
    const [hasLiked, setHasLiked] = useState(false);
    const [hasSaved, setHasSaved] = useState(false);
    const [newComment, setNewComment] = useState('');

    // UI State
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [servings, setServings] = useState(4); // Default to 4 servings
    const [checkedSteps, setCheckedSteps] = useState(new Set());
    const [deleting, setDeleting] = useState(false);

    // Helpers
    const commentInputRef = useRef(null);

    useEffect(() => {
        const fetchRecipeData = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await api.get(`/recipes/${id}`);

                if (response.data.success) {
                    const fetchedRecipe = response.data.data;
                    setRecipe(fetchedRecipe);
                    setLikes(fetchedRecipe.likes_count || 0);
                    setAuthorName(fetchedRecipe.users?.name || 'Chef');
                } else {
                    throw new Error("Failed to load recipe");
                }

                // Temporary Mock Comments
                setComments([
                    { id: 'c1', author_name: 'Food Critic', content: 'This turned out absolutely perfect! Highly recommend.', created_at: new Date(Date.now() - 3600000).toISOString() }
                ]);

                // 3. User Interactions (if logged in)
                if (user) {
                    setHasLiked(false);
                    setHasSaved(false);
                }

            } catch (err) {
                console.error("Error fetching recipe:", err);
                setError("Recipe not found or failed to load.");
            } finally {
                setLoading(false);
            }
        };

        fetchRecipeData();
        window.scrollTo(0, 0);
    }, [id, user]);

    // --- Handlers ---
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

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this recipe?")) return;
        setDeleting(true);
        try {
            await api.delete(`/recipes/${recipe.id}`);
            navigate('/recipes');
        } catch (err) {
            console.error(err);
            alert("Failed to delete recipe");
            setDeleting(false);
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
                title: recipe?.title || 'Amazing Recipe',
                url: window.location.href,
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert("Link copied to clipboard!");
        }
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!user) return alert("Login to comment");
        if (!newComment.trim()) return;

        try {
            const newCommentObj = {
                id: Math.random().toString(),
                author_id: user.id,
                author_name: user.name,
                content: newComment.trim(),
                created_at: new Date().toISOString()
            };

            setComments([newCommentObj, ...comments]);
            setNewComment('');
        } catch (err) {
            alert("Failed to post comment");
        }
    };

    const toggleStep = (index) => {
        setCheckedSteps(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) newSet.delete(index);
            else newSet.add(index);
            return newSet;
        });
    };

    const scaleIngredient = (text) => {
        // Basic naive scaler: checks for fractions or decimals at start of string and multiplies
        // Handles cases like "1.5 cups" or "2 onions"
        const ratio = servings / 4; // 4 is assumed base servings if not specified
        if (ratio === 1) return text;

        return text.replace(/^([\d.,/]+)/, (match) => {
            // Very basic handling, for a production app a standard NLP recipe parser like 'recipe-ingredient-parser-v3' is ideal
            const num = parseFloat(match);
            if (!isNaN(num)) {
                const scaled = num * ratio;
                return Number.isInteger(scaled) ? scaled : scaled.toFixed(1);
            }
            return match;
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Loader2 className="animate-spin h-12 w-12 text-brand-500" />
            </div>
        );
    }

    if (error || !recipe) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Oops!</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
                <Link to="/" className="px-6 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors">Go Home</Link>
            </div>
        );
    }

    // Parse arrays securely
    const ingredients = typeof recipe.ingredients === 'string' ? recipe.ingredients.split('\n').filter(i => i.trim()) : [];
    const instructions = recipe.instructions ? recipe.instructions.split('\n').filter(i => i.trim()) : [];
    let tags = [];
    try {
        tags = typeof recipe.tags === 'string' ? JSON.parse(recipe.tags) : recipe.tags || [];
    } catch (e) { tags = [] }

    const isOwner = user && user.id === recipe.user_id;

    // Video Embed Extractor (Youtube)
    const getEmbedUrl = (url) => {
        if (!url) return null;
        const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))((\w|-){11})/);
        return match ? `https://www.youtube.com/embed/${match[1]}` : null;
    };
    const embedUrl = getEmbedUrl(recipe.video_url);

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-20 pt-6 transition-colors duration-200">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex flex-wrap gap-2 mb-4">
                        {recipe.category && (
                            <span className="px-4 py-1.5 bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 text-xs font-black uppercase tracking-widest rounded-full border border-brand-200/50 dark:border-brand-500/20">
                                {recipe.category}
                            </span>
                        )}
                    </div>

                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 dark:text-white font-serif tracking-tight leading-[1.1] mb-8">
                        {recipe.title}
                    </h1>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800/60">
                        {/* Author & Stats */}
                        <div className="flex items-center flex-wrap gap-x-6 gap-y-4">
                            <Link to={`/profile/${recipe.user_id}`} className="flex items-center gap-3 group">
                                <img src={`https://ui-avatars.com/api/?name=${authorName}&background=random`} alt={authorName} loading="lazy" className="w-12 h-12 rounded-full border-2 border-transparent group-hover:border-brand-500 transition-colors shadow-sm object-cover" />
                                <div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-0.5">Recipe by</p>
                                    <p className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{authorName}</p>
                                </div>
                            </Link>

                            <div className="h-10 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

                            <div className="flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-300">
                                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 px-4 py-2 rounded-xl"><Clock className="w-4 h-4 text-brand-500" /> {recipe.time || '25 mins'}</div>
                                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 px-4 py-2 rounded-xl"><FileText className="w-4 h-4 text-brand-500" /> {ingredients.length} Ingredients</div>
                                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-4 py-2 rounded-xl"><Star className="w-4 h-4 fill-current text-amber-500" /> <span>{recipe.rating || '4.8'}</span></div>
                            </div>
                        </div>

                        {/* Action Bar */}
                        <div className="flex items-center gap-2 shrink-0">
                            {isOwner && (
                                <>
                                    <Link to={`/edit/${recipe.id}`} className="p-2 sm:px-4 flex items-center gap-2 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
                                        <Edit className="w-5 h-5" /> <span className="hidden sm:inline font-bold text-sm">Edit</span>
                                    </Link>
                                    <button onClick={handleDelete} disabled={deleting} className="p-2 sm:px-4 flex items-center gap-2 text-red-600 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-all shadow-sm">
                                        {deleting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />} <span className="hidden sm:inline font-bold text-sm">Delete</span>
                                    </button>
                                </>
                            )}
                            <button onClick={handleShare} className="p-2 sm:px-4 flex items-center gap-2 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
                                <Share2 className="w-5 h-5" /> <span className="hidden sm:inline font-bold text-sm">Share</span>
                            </button>
                            <button onClick={handleSave} className={`p-2 sm:px-4 flex items-center gap-2 border rounded-xl transition-all shadow-sm ${hasSaved ? 'bg-brand-50 border-brand-200 text-brand-600 dark:bg-brand-500/10 dark:border-brand-500/30 dark:text-brand-400' : 'text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                                <Bookmark className="w-5 h-5" fill={hasSaved ? "currentColor" : "none"} /> <span className="hidden sm:inline font-bold text-sm">{hasSaved ? 'Saved' : 'Save'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Hero Media Section */}
                <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-200 dark:bg-slate-800 mb-12 h-[350px] sm:h-[450px] lg:h-[550px] w-full relative group">
                    <img
                        src={recipe.image_url || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1600&q=80"}
                        alt={recipe.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 mix-blend-multiply"></div>

                    {/* Like Button Floating Overlay */}
                    <button onClick={handleLike} className="absolute bottom-6 right-6 lg:bottom-10 lg:right-10 px-6 py-4 flex items-center gap-3 text-white bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl hover:bg-white/20 hover:scale-105 transition-all shadow-2xl group/like z-10">
                        <Heart className={`w-7 h-7 transition-transform duration-300 ${hasLiked ? 'fill-brand-500 text-brand-500 scale-110 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'fill-none text-white group-hover/like:scale-110'}`} />
                        <span className="font-extrabold text-xl">{likes} Likes</span>
                    </button>

                    {embedUrl && (
                        <a href="#video-section" className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm z-10">
                            <div className="flex flex-col items-center justify-center w-24 h-24 bg-brand-500/90 backdrop-blur-md rounded-full border-4 border-white shadow-2xl hover:scale-110 transition-transform">
                                <PlayCircle className="w-12 h-12 text-white" fill="currentColor" />
                            </div>
                        </a>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                    {/* Main Content Column */}
                    <div className="lg:col-span-2 space-y-12">

                        {/* Ingredients Section */}
                        <section className="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-[2rem] shadow-sm border border-slate-200 dark:border-slate-800">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-6">
                                <h2 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3 font-serif">
                                    <ChefHat className="text-brand-500 w-8 h-8" /> Ingredients
                                </h2>

                                {/* Dynamic Servings Adjuster */}
                                <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1.5 self-start sm:self-auto shadow-sm">
                                    <button onClick={() => setServings(s => Math.max(1, s - 1))} className="w-10 h-10 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-brand-600 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all font-bold text-xl hover:shadow-sm">-</button>
                                    <div className="px-5 text-sm font-black text-slate-800 dark:text-slate-200 w-28 text-center uppercase tracking-wider">
                                        {servings} Servs
                                    </div>
                                    <button onClick={() => setServings(s => s + 1)} className="w-10 h-10 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-brand-600 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all font-bold text-xl hover:shadow-sm">+</button>
                                </div>
                            </div>

                            <ul className="space-y-4">
                                {ingredients.map((ing, i) => (
                                    <li key={i} className="flex gap-5 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/20 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors group">
                                        <div className="mt-1 flex-shrink-0 w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-500/20 flex items-center justify-center group-hover:bg-brand-500 group-hover:text-white transition-colors duration-300">
                                            <div className="w-2.5 h-2.5 rounded-full bg-brand-500 group-hover:bg-white transition-colors duration-300"></div>
                                        </div>
                                        <span className="text-slate-700 dark:text-slate-300 leading-relaxed text-lg font-medium">
                                            {scaleIngredient(ing)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        {/* Instructions Section */}
                        <section className="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-[2rem] shadow-sm border border-slate-200 dark:border-slate-800">
                            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-10 font-serif">Instructions</h2>

                            <div className="space-y-8">
                                {instructions.map((inst, i) => {
                                    const isChecked = checkedSteps.has(i);
                                    return (
                                        <div
                                            key={i}
                                            onClick={() => toggleStep(i)}
                                            className={`flex gap-6 cursor-pointer group transition-all duration-300 ${isChecked ? 'opacity-40' : 'opacity-100'}`}
                                        >
                                            {/* Step Number Bubble */}
                                            <div className="flex-shrink-0">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-all duration-300 shadow-sm ${isChecked ? 'bg-brand-500 border-brand-500 text-white shadow-brand-500/30' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 group-hover:border-brand-400 group-hover:text-brand-600 shadow-slate-200/50'}`}>
                                                    {isChecked ? <CheckCircle2 className="w-7 h-7" /> : <span className="font-black text-xl">{i + 1}</span>}
                                                </div>
                                            </div>

                                            {/* Step Text */}
                                            <div className="pt-2 flex-1 border-b border-slate-100 dark:border-slate-800/50 pb-10 group-last:border-0 group-last:pb-0">
                                                <p className={`text-lg sm:text-[19px] leading-relaxed transition-all duration-300 ${isChecked ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-200 font-medium'}`}>
                                                    {inst}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Video Section (if exists) */}
                        {embedUrl && (
                            <section id="video-section" className="bg-slate-900 dark:bg-slate-950 p-6 sm:p-10 rounded-[2rem] shadow-2xl border border-slate-800 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                                <h2 className="text-3xl font-black text-white mb-8 flex items-center gap-3 relative z-10 font-serif">
                                    <Video className="text-brand-500 w-8 h-8" /> Follow Along
                                </h2>
                                <div className="relative z-10 aspect-video rounded-2xl overflow-hidden bg-black border border-slate-700 shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-4 ring-white/5 mx-auto">
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        src={embedUrl}
                                        title="Recipe Video"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        className="w-full h-full"
                                    ></iframe>
                                </div>
                            </section>
                        )}

                        {/* Tags Banner */}
                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-4">
                                {tags.map((t, i) => (
                                    <span key={i} className="px-4 py-2 bg-slate-200/50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                                        {t.startsWith('#') ? t : `#${t}`}
                                    </span>
                                ))}
                            </div>
                        )}

                    </div>

                    {/* Sidebar / Comments Column */}
                    <div className="lg:col-span-1 space-y-8">

                        <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 sticky top-[88px] flex flex-col h-[600px] overflow-hidden">
                            {/* Comments Header */}
                            <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 z-10 shrink-0 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <MessageCircle className="w-5 h-5 text-brand-500" /> Comments ({comments.length})
                                </h3>
                            </div>

                            {/* Comments List */}
                            <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/50 dark:bg-slate-900/50">
                                {comments.length === 0 ? (
                                    <div className="text-center text-slate-500 dark:text-slate-400 mt-10 text-sm">
                                        No comments yet. Be the first to review!
                                    </div>
                                ) : (
                                    comments.map(c => (
                                        <div key={c.id} className="flex gap-3">
                                            <div className="h-8 w-8 rounded-full shrink-0 overflow-hidden bg-brand-100 border border-brand-200 dark:border-slate-700">
                                                <img src={`https://ui-avatars.com/api/?name=${c.author_name}&background=random`} alt={c.author_name} loading="lazy" className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 dark:border-slate-700/50 inline-block w-full text-sm">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="font-bold text-slate-900 dark:text-white">{c.author_name}</span>
                                                        <span className="text-[10px] text-slate-400">{formatDate(c.created_at)}</span>
                                                    </div>
                                                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{c.content}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Comment Input Box */}
                            <form onSubmit={handlePostComment} className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                                <div className="relative">
                                    <textarea
                                        ref={commentInputRef}
                                        value={newComment}
                                        onChange={e => setNewComment(e.target.value)}
                                        placeholder={user ? "Write a comment..." : "Login to comment..."}
                                        disabled={!user}
                                        rows={2}
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-transparent focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-1 focus:ring-brand-500 rounded-xl px-4 py-3 text-sm outline-none transition-colors border text-slate-700 dark:text-slate-200 placeholder-slate-500 resize-none pr-12"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!newComment.trim() || !user}
                                        className="absolute right-3 bottom-3 p-1.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white rounded-lg transition-colors focus:outline-none"
                                    >
                                        <Send className="w-4 h-4 ml-0.5" />
                                    </button>
                                </div>
                            </form>
                        </section>

                    </div>

                </div>
            </div>
        </div>
    );
}
