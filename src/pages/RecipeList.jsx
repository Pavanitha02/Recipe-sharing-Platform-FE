import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import FeedPost from '../components/FeedPost';
import { Loader2, X, Send } from 'lucide-react';
import api from '../api/axios';

export default function RecipeList() {
    const { user } = useAuth();
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);

    // Pagination
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(0);
    const PAGE_SIZE = 5;

    // Comments Modal State
    const [activeRecipe, setActiveRecipe] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);

    const observer = useRef(null);
    const lastRecipeElementRef = useCallback(node => {
        if (loading || loadingMore) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });

        if (node) observer.current.observe(node);
    }, [loading, loadingMore, hasMore]);

    // Fetch initial recipes
    useEffect(() => {
        const fetchRecipes = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await api.get('/recipes', { params: { page: 1, limit: PAGE_SIZE } });
                setRecipes(res.data.data);
                setHasMore(res.data.pagination.page < res.data.pagination.totalPages);
            } catch (err) {
                console.error("Error fetching recipes:", err);
                setError("Failed to load feed. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        setPage(1); // Reset page on mount to 1
        fetchRecipes();
    }, []);

    // Fetch more recipes when page changes
    useEffect(() => {
        if (page <= 1) return; // Skip initial load

        const fetchMore = async () => {
            setLoadingMore(true);
            try {
                const res = await api.get('/recipes', { params: { page, limit: PAGE_SIZE } });
                const newRecipes = res.data.data;

                setRecipes(prev => {
                    // Filter out duplicates just in case new posts were added
                    const existingIds = new Set(prev.map(p => p.id));
                    const newUniquePosts = (newRecipes || []).filter(p => !existingIds.has(p.id));
                    return [...prev, ...newUniquePosts];
                });

                setHasMore(res.data.pagination.page < res.data.pagination.totalPages);
            } catch (err) {
                console.error("Error fetching more recipes:", err);
            } finally {
                setLoadingMore(false);
            }
        };

        fetchMore();
    }, [page]);

    // Comment Handling
    const openComments = async (recipe) => {
        setActiveRecipe(recipe);
        setLoadingComments(true);

        try {
            await new Promise(r => setTimeout(r, 400));
            // Mock comments
            setComments([
                { id: '1', author_name: 'FoodieG', content: 'Looks delicious!!', created_at: new Date().toISOString() },
                { id: '2', author_name: 'Chef John', content: 'Great job!', created_at: new Date().toISOString() }
            ]);
        } catch (err) {
            console.error("Failed to load comments", err);
        } finally {
            setLoadingComments(false);
        }
    };

    const closeComments = () => {
        setActiveRecipe(null);
        setComments([]);
        setNewComment('');
        // document.body.style.overflow = 'unset';
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!user) return alert("Please login to comment");
        if (!newComment.trim() || !activeRecipe) return;

        try {
            const newCommentObj = {
                id: Math.random().toString(),
                author_name: user.name,
                content: newComment.trim(),
                created_at: new Date().toISOString()
            };
            setComments(prev => [...prev, newCommentObj]);
            setNewComment('');
        } catch (err) {
            console.error(err);
            alert("Failed to post comment");
        }
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-20 pt-8 transition-colors duration-200">
            <div className="max-w-xl mx-auto px-4 sm:px-0">

                {/* Header (Mobile) */}
                <div className="sm:hidden mb-6 mt-2 pb-4 border-b border-slate-200 dark:border-slate-800 sticky top-[64px] bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md z-30">
                    <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-serif">Recipe Feed</h1>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-center">
                        {error}
                    </div>
                )}

                {/* Feed Posts */}
                <div className="space-y-10 sm:space-y-12">
                    {loading && page === 0 ? (
                        // Initial Loading Skeletons
                        [1, 2, 3].map(i => (
                            <div key={i} className="animate-pulse bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl h-[500px]"></div>
                        ))
                    ) : recipes.length === 0 ? (
                        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                            <p className="text-slate-500 dark:text-slate-400 text-lg">No recipes to show yet.</p>
                            <p className="text-sm text-slate-400 mt-2">Follow more creators to see their posts here!</p>
                        </div>
                    ) : (
                        recipes.map((r, index) => {
                            // Attach ref to the last element for intersection observer
                            if (recipes.length === index + 1) {
                                return (
                                    <div ref={lastRecipeElementRef} key={r.id}>
                                        <FeedPost recipe={r} onCommentClick={openComments} />
                                    </div>
                                );
                            } else {
                                return <FeedPost key={r.id} recipe={r} onCommentClick={openComments} />;
                            }
                        })
                    )}
                </div>

                {/* Infinite Scroll Loader */}
                {loadingMore && (
                    <div className="py-8 flex justify-center">
                        <Loader2 className="animate-spin h-8 w-8 text-brand-500" />
                    </div>
                )}

                {!hasMore && recipes.length > 0 && (
                    <div className="py-12 text-center text-sm font-medium text-slate-400">
                        You've caught up on all recipes!
                    </div>
                )}

            </div>

            {/* Comments Slide-over / Modal */}
            {activeRecipe && (
                <div className="fixed inset-0 z-[100] flex text-left justify-end bg-black/60 backdrop-blur-sm transition-opacity">

                    <div className="absolute inset-0" onClick={closeComments}></div>

                    <div className="relative w-full max-w-md h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col transform transition-transform border-l border-slate-200 dark:border-slate-800 animate-slide-in-right">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-4 mt-2 border-b border-slate-100 dark:border-slate-800 h-16 shrink-0 bg-white dark:bg-slate-900 sticky top-0 z-10">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Comments</h3>
                            <button onClick={closeComments} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 dark:text-slate-400">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Comments List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-6 flex flex-col">

                            {/* Caption */}
                            <div className="flex gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                                <div className="h-8 w-8 rounded-full bg-brand-100 shrink-0 border border-slate-200 overflow-hidden">
                                    <img src={`https://ui-avatars.com/api/?name=${activeRecipe.profiles?.name || 'Chef'}&background=random`} alt="Author" loading="lazy" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-900 dark:text-slate-100">
                                        <span className="font-semibold mr-2">{activeRecipe.profiles?.name || 'Chef'}</span>
                                        {activeRecipe.description}
                                    </p>
                                </div>
                            </div>

                            {loadingComments ? (
                                <div className="flex justify-center items-center h-32">
                                    <Loader2 className="animate-spin h-6 w-6 text-brand-500" />
                                </div>
                            ) : comments.length === 0 ? (
                                <div className="text-center text-slate-500 dark:text-slate-400 py-10 my-auto text-sm">
                                    No comments yet. <br /> Be the first to start the conversation!
                                </div>
                            ) : (
                                comments.map(c => (
                                    <div key={c.id} className="flex gap-3 group">
                                        <div className="h-8 w-8 rounded-full bg-slate-200 shrink-0 overflow-hidden">
                                            <img src={`https://ui-avatars.com/api/?name=${c.author_name}&background=random`} alt={c.author_name} loading="lazy" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl rounded-tl-sm inline-block">
                                                <span className="font-semibold text-xs text-slate-900 dark:text-white block mb-1">{c.author_name}</span>
                                                <p className="text-sm text-slate-800 dark:text-slate-200">{c.content}</p>
                                            </div>
                                            <div className="flex gap-4 mt-2 px-2 text-[11px] font-semibold text-slate-500">
                                                <span className="cursor-pointer hover:text-slate-700">Reply</span>
                                                <span className="cursor-pointer hover:text-slate-700">Like</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Comment Input */}
                        <form onSubmit={handlePostComment} className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 hidden sm:block rounded-full bg-brand-500 shrink-0 overflow-hidden">
                                    {user && <img src={`https://ui-avatars.com/api/?name=${user.name}&background=random&color=fff`} alt={user.name} loading="lazy" className="w-full h-full object-cover" />}
                                </div>
                                <div className="flex-1 relative">
                                    <input
                                        type="text"
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder={user ? `Add a comment as ${user.name}...` : 'Login to comment...'}
                                        disabled={!user}
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-transparent focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-0 rounded-full pl-4 pr-12 py-2.5 text-sm outline-none transition-colors border text-slate-700 dark:text-slate-200 placeholder-slate-500"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!newComment.trim() || !user}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-brand-500 hover:text-brand-600 disabled:opacity-50 disabled:hover:text-brand-500 transition-colors bg-brand-50 dark:bg-brand-900/30 rounded-full"
                                    >
                                        <Send className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}
