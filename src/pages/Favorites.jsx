import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock, Star, Trash2, Maximize2, Loader2, X, PlayCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Favorites() {
    const { user } = useAuth();
    const [savedRecipes, setSavedRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Quick View Modal State
    const [quickViewRecipe, setQuickViewRecipe] = useState(null);

    useEffect(() => {
        if (!user) return; // Auth block handled below

        const fetchFavorites = async () => {
            setLoading(true);
            setError(null);
            try {
                await new Promise(r => setTimeout(r, 600));

                // MOCK DATA
                setSavedRecipes([
                    {
                        id: 'mock-f1',
                        title: 'Golden Pancakes',
                        image_url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=800',
                        time: '20 mins',
                        rating: 4.8,
                        category: 'Breakfast',
                        profiles: { name: 'Chef John' },
                        description: '1 cup flour\n1 cup milk\n1 egg'
                    },
                    {
                        id: 'mock-f2',
                        title: 'Spicy Ramen',
                        image_url: 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=800',
                        time: '30 mins',
                        rating: 4.9,
                        category: 'Lunch',
                        profiles: { name: 'Chef Alex' },
                        description: 'Noodles\nSpicy Broth\nEgg\nPork belly'
                    }
                ]);

            } catch (err) {
                console.error("Error fetching favorites:", err);
                setError("Failed to load saved recipes. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchFavorites();
        window.scrollTo(0, 0);
    }, [user]);

    // Handle Remove
    const handleRemoveFavorite = async (recipeId, e) => {
        if (e) e.stopPropagation(); // prevent modal opening if clicked from card

        try {
            await new Promise(r => setTimeout(r, 300));

            // Update UI optimistically
            setSavedRecipes(prev => prev.filter(r => r.id !== recipeId));
            if (quickViewRecipe && quickViewRecipe.id === recipeId) {
                setQuickViewRecipe(null);
            }

        } catch (err) {
            alert("Failed to remove from saved.");
            console.error(err);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
                <Bookmark className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Save your favorites</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-sm">Log in to save recipes to your collection and easily find them later.</p>
                <Link to="/login" className="px-6 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors font-medium">Log In</Link>
            </div>
        );
    }

    // Filter Logic
    const filteredRecipes = savedRecipes.filter(r =>
        r.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.profiles?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8 transition-colors duration-200 relative">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-serif flex items-center gap-3">
                            <span className="p-2 bg-brand-100 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded-xl">
                                <Bookmark fill="currentColor" className="h-6 w-6" />
                            </span>
                            Saved Recipes
                        </h1>
                        <p className="mt-2 text-slate-600 dark:text-slate-400 font-medium">
                            You have {savedRecipes.length} recipes bookmarked.
                        </p>
                    </div>

                    <div className="w-full md:w-72">
                        <input
                            type="text"
                            placeholder="Search your saved recipes..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white placeholder-slate-400 transition-colors shadow-sm"
                        />
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-center shadow-sm">
                        {error}
                    </div>
                )}

                {/* Content Area */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="animate-spin h-10 w-10 text-brand-500" />
                    </div>
                ) : savedRecipes.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 sm:p-20 text-center border border-slate-200 dark:border-slate-800 shadow-sm border-dashed">
                        <Bookmark className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No saved recipes yet</h3>
                        <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                            Browsing the feed? Tap the bookmark icon on any recipe to save it here for quick access later!
                        </p>
                        <Link to="/recipes" className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 text-white font-bold rounded-xl hover:bg-brand-600 transition-colors shadow-md hover:shadow-lg hover:-translate-y-0.5">
                            Explore Recipes
                        </Link>
                    </div>
                ) : filteredRecipes.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                        <p className="text-slate-500 dark:text-slate-400 text-lg">No saved recipes match "{searchQuery}"</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredRecipes.map(recipe => (

                            <div
                                key={recipe.id}
                                className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                            >
                                {/* Image Section */}
                                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer" onClick={() => setQuickViewRecipe(recipe)}>
                                    <img
                                        src={recipe.image_url || recipe.image || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&q=80"}
                                        alt={recipe.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />

                                    {/* Category Badge */}
                                    {recipe.category && (
                                        <div className="absolute top-3 left-3 bg-white/90 dark:bg-black/70 backdrop-blur-sm px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white rounded-md shadow-sm">
                                            {recipe.category}
                                        </div>
                                    )}

                                    {/* Quick View Overlay (Hover) */}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                        <span className="flex items-center gap-2 bg-white/90 text-slate-900 px-4 py-2 rounded-full font-bold text-sm shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                            <Maximize2 className="w-4 h-4" /> Quick View
                                        </span>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-4">
                                    <div className="flex justify-between items-start gap-2 mb-2">
                                        <h3 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                                            <Link to={`/recipe/${recipe.id}`}>{recipe.title}</Link>
                                        </h3>

                                        {/* Explicit Remove Button */}
                                        <button
                                            onClick={(e) => handleRemoveFavorite(recipe.id, e)}
                                            title="Remove from saved"
                                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors shrink-0"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <p className="text-sm font-medium text-slate-500 mb-3">
                                        By <span className="text-slate-800 dark:text-slate-300">{recipe.profiles?.name || 'Chef'}</span>
                                    </p>

                                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {recipe.time || '25 min'}</span>
                                        <span className="flex items-center gap-1 text-amber-500"><Star className="w-3.5 h-3.5 fill-current" /> {recipe.rating || '4.8'}</span>
                                    </div>
                                </div>
                            </div>

                        ))}
                    </div>
                )}

            </div>

            {/* --- Quick View Modal --- */}
            {quickViewRecipe && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm transition-opacity">

                    {/* Modal Drop backdrop */}
                    <div className="absolute inset-0" onClick={() => setQuickViewRecipe(null)}></div>

                    {/* Modal Container */}
                    <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] animate-slide-up">

                        {/* Close Button Button */}
                        <button
                            onClick={() => setQuickViewRecipe(null)}
                            className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors backdrop-blur-md"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {/* Image Half */}
                        <div className="w-full md:w-1/2 h-64 md:h-auto relative bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                            <img
                                src={quickViewRecipe.image_url || quickViewRecipe.image || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&q=80"}
                                alt={quickViewRecipe.title}
                                className="w-full h-full object-cover"
                            />

                            {quickViewRecipe.video_url && (
                                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 shadow-sm border border-white/20">
                                    <PlayCircle className="w-3.5 h-3.5" /> Includes Video
                                </div>
                            )}
                        </div>

                        {/* Info Half */}
                        <div className="w-full md:w-1/2 flex flex-col p-6 sm:p-8 overflow-y-auto">
                            <div className="flex flex-wrap gap-2 mb-3">
                                {quickViewRecipe.category && (
                                    <span className="px-3 py-1 bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 text-xs font-bold uppercase tracking-wider rounded-sm">
                                        {quickViewRecipe.category}
                                    </span>
                                )}
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif mb-2">
                                {quickViewRecipe.title}
                            </h2>

                            <p className="text-slate-600 dark:text-slate-400 capitalize mb-6">By {quickViewRecipe.profiles?.name || 'Chef'}</p>

                            <div className="flex gap-6 pb-6 border-b border-slate-100 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-6">
                                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-brand-500" /> {quickViewRecipe.time || '25 mins'}</div>
                                <div className="flex items-center gap-2"><Star className="w-4 h-4 text-amber-500" /> {quickViewRecipe.rating || '4.8'} Rating</div>
                            </div>

                            {/* Snippets  */}
                            <div className="space-y-4 mb-8 flex-1">
                                <div>
                                    <h4 className="font-bold text-slate-900 dark:text-white mb-2">Ingredients Preview</h4>
                                    <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1 list-disc pl-5 line-clamp-4">
                                        {(quickViewRecipe.description ? quickViewRecipe.description.split('\n') : []).map((ing, i) => (
                                            <li key={i}>{ing}</li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {(() => {
                                        try {
                                            const tags = typeof quickViewRecipe.tags === 'string' ? JSON.parse(quickViewRecipe.tags) : quickViewRecipe.tags || [];
                                            return tags.slice(0, 3).map((t, i) => (
                                                <span key={i} className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 px-2 py-1 rounded">#{t}</span>
                                            ))
                                        } catch (e) { return null }
                                    })()}
                                </div>
                            </div>

                            {/* Action Footer */}
                            <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
                                <Link
                                    to={`/recipe/${quickViewRecipe.id}`}
                                    className="flex-1 text-center py-3 bg-brand-500 text-white font-bold rounded-xl hover:bg-brand-600 transition-colors shadow-sm"
                                >
                                    View Full Recipe
                                </Link>

                                <button
                                    onClick={() => handleRemoveFavorite(quickViewRecipe.id)}
                                    className="px-4 py-3 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-red-50 hover:text-red-500 hover:border-red-200 dark:hover:bg-red-900/20 dark:hover:border-red-800 transition-colors"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
