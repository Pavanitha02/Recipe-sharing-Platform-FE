import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard';
import Reveal from '../components/Reveal';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { Sparkles, ChefHat, ArrowRight } from 'lucide-react';

export default function Home() {
    const { user } = useAuth();
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecipes = async () => {
            try {
                const res = await api.get('/recipes', { params: { limit: 12 } });
                setRecipes(res.data?.data || []);
            } catch (error) {
                console.error("Failed to load featured recipes", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecipes();
    }, []);

    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            <section className="relative bg-[#F8FAFC] dark:bg-[#0F172A] pt-20 pb-24 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-green-50/50 to-transparent dark:from-green-900/10 dark:to-transparent -z-10"></div>

                <div className="w-full mx-auto px-6 md:px-10 lg:px-20 xl:px-28 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">

                        {/* Hero Text */}
                        <Reveal animation="fade-in-up" delay={100}>
                            <div className="text-left flex flex-col items-start">
                                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6 tracking-tight">
                                    Share and Discover <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-400">Amazing Recipes</span>
                                </h1>
                                <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-xl leading-relaxed">
                                    Join a community of food lovers. Discover new recipes, save favorites, and share your own creations.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                    <Link
                                        to="/recipes"
                                        className="px-8 py-4 bg-[#22C55E] text-white font-bold rounded-full shadow-xl shadow-green-500/20 hover:bg-green-600 hover:-translate-y-1 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 text-lg"
                                    >
                                        <Sparkles className="w-5 h-5" /> Browse Recipes
                                    </Link>
                                    <Link
                                        to={user ? "/create" : "/signup"}
                                        className="px-8 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 hover:-translate-y-1 active:scale-95 shadow-lg shadow-slate-200/50 dark:shadow-none transition-all duration-300 flex items-center justify-center gap-2 text-lg"
                                    >
                                        <ChefHat className="w-5 h-5" /> {user ? "Create Recipe" : "Join Community"}
                                    </Link>
                                </div>
                            </div>
                        </Reveal>

                        {/* Hero Collage Grid */}
                        <div className="hidden lg:grid grid-cols-12 gap-4 h-[600px] relative">
                            {/* Tall Left Image */}
                            <div className="col-span-5 relative mt-12 animate-float" style={{ animationDelay: '0s' }}>
                                <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80" alt="Fresh salad bowl" className="w-full h-[320px] object-cover rounded-[2rem] shadow-xl hover:scale-[1.03] transition-transform duration-500" />
                            </div>

                            {/* Top Right Image */}
                            <div className="col-span-7 relative animate-float" style={{ animationDelay: '1s' }}>
                                <img src="https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80" alt="Pasta dish" className="w-full h-[260px] object-cover rounded-[2rem] shadow-xl hover:scale-[1.03] transition-transform duration-500" />
                            </div>

                            {/* Bottom Middle Image */}
                            <div className="col-span-6 col-start-4 relative -mt-16 z-10 animate-float" style={{ animationDelay: '2s' }}>
                                <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80" alt="Pizza" className="w-full h-[280px] object-cover rounded-[2rem] shadow-2xl border-4 border-white dark:border-slate-900 hover:scale-[1.03] transition-transform duration-500" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Recipes Masonry Feed */}
            <section className="py-20 bg-slate-50 dark:bg-slate-950">
                <div className="w-full mx-auto px-6 md:px-10 lg:px-20 xl:px-28">

                    <Reveal animation="zoom-in" delay={200}>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
                            <div>
                                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Discover Recipes</h2>
                                <p className="text-slate-600 dark:text-slate-400">Trending culinary inspirations from our community.</p>
                            </div>
                            <Link to="/recipes" className="inline-flex items-center gap-2 text-green-500 hover:text-green-600 dark:hover:text-green-400 font-bold hover:translate-x-1 transition-all">
                                Explore more <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </Reveal>

                    {loading ? (
                        <div className="masonry-grid">
                            {/* Loading Skeletons */}
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                <div key={i} className="masonry-item animate-pulse flex flex-col bg-slate-200 dark:bg-slate-800 rounded-3xl" style={{ height: `${Math.floor(Math.random() * (400 - 250 + 1) + 250)}px` }}></div>
                            ))}
                        </div>
                    ) : recipes.length === 0 ? (
                        <div className="w-full text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 shadow-sm">
                            <ChefHat className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No recipes yet</h3>
                            <p className="text-slate-500 max-w-md mx-auto mb-6">Be the first to share a culinary creation with the community!</p>
                            <Link to="/create" className="inline-flex px-6 py-3 bg-green-500 text-white font-bold rounded-full hover:bg-green-600 active:scale-95 transition-all shadow-md">Create Recipe</Link>
                        </div>
                    ) : (
                        <div className="masonry-grid">
                            {recipes.map((r, index) => (
                                <Reveal key={r.id} animation="fade-in-up" delay={(index % 4) * 100}>
                                    <div className="masonry-item">
                                        <RecipeCard recipe={r} />
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
