import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    Settings, ChefHat, BookOpen, Bookmark, Heart,
    MapPin, Link as LinkIcon, Calendar, Loader2, CalendarDays
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import RecipeCard from '../components/RecipeCard';
import Reveal from '../components/Reveal';

export default function Profile() {
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const profileId = id || currentUser?.id;

    const [profile, setProfile] = useState(null);
    const [createdRecipes, setCreatedRecipes] = useState([]);
    const [savedRecipes, setSavedRecipes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('created'); // 'created' | 'saved' | 'liked' | 'plans'

    const [stats, setStats] = useState({ followers: 0, likes_received: 0 });

    useEffect(() => {
        if (!profileId) return;

        const fetchProfileData = async () => {
            setLoading(true);
            setError(null);

            try {
                await new Promise(r => setTimeout(r, 600));

                if (profileId === currentUser?.id) {
                    setProfile({ id: currentUser.id, name: currentUser.name, created_at: new Date().toISOString() });
                } else {
                    setProfile({ id: profileId, name: `Chef ${profileId.substring(0, 4)}`, created_at: new Date(Date.now() - 10000000000).toISOString() });
                }

                setCreatedRecipes([
                    {
                        id: 'mock-p1',
                        title: 'Perfect Avocado Toast',
                        image_url: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=800',
                        time: '15 min',
                        rating: 4.8,
                        author: { name: currentUser?.name || 'Chef' }
                    },
                    {
                        id: 'mock-p3',
                        title: 'Blueberry Pancakes',
                        image_url: 'https://images.unsplash.com/photo-1598514982205-f36b96d1ea8d?w=800',
                        time: '20 min',
                        rating: 4.9,
                        author: { name: currentUser?.name || 'Chef' }
                    }
                ]);

                setSavedRecipes([
                    {
                        id: 'mock-p2',
                        title: 'Creamy Tomato Soup',
                        image_url: 'https://images.unsplash.com/photo-1548484196-857e4e16efeb?w=800',
                        time: '25 min',
                        rating: 4.9,
                        author: { name: 'Chef Maria' }
                    }
                ]);

                setStats({
                    followers: Math.floor(Math.random() * 5000) + 120,
                    likes_received: Math.floor(Math.random() * 20000) + 500
                });

            } catch (err) {
                console.error("Error fetching profile:", err);
                setError("Could not load profile data.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();
        window.scrollTo(0, 0);
    }, [profileId, currentUser]);

    if (!profileId) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] px-4 text-center">
                <ChefHat className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Please log in</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6">You need to be logged in to view your profile.</p>
                <Link to="/login" className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium">Log In</Link>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A]">
                <Loader2 className="animate-spin h-10 w-10 text-green-500" />
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] px-4 text-center">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Profile Not Found</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6">{error || "This user doesn't exist or has been removed."}</p>
                <Link to="/" className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium">Go Home</Link>
            </div>
        );
    }

    const isOwnProfile = currentUser && currentUser.id === profileId;
    const displayName = profile.name || 'Anonymous Chef';
    const displayedRecipes = activeTab === 'created' ? createdRecipes : activeTab === 'saved' ? savedRecipes : [];

    return (
        <div className="bg-[#F8FAFC] dark:bg-[#0F172A] min-h-screen pb-20 transition-colors duration-200">

            {/* Profile Header Banner */}
            <div className="h-48 sm:h-72 md:h-[400px] w-full relative group">
                <img
                    src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=2000&q=80"
                    alt="Kitchen cover"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/20 to-transparent"></div>
            </div>

            <div className="w-full mx-auto px-6 md:px-10 lg:px-20 xl:px-28">

                {/* Profile Info Card Container */}
                <Reveal animation="fade-in-up" delay={100}>
                    <div className="relative -mt-24 sm:-mt-28 md:-mt-36 mb-12">
                        <div className="bg-white dark:bg-[#1E293B] rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none p-6 sm:p-10 border border-slate-100 dark:border-slate-800/50">

                            <div className="flex flex-col md:flex-row gap-6 sm:gap-10 items-center md:items-end text-center md:text-left">

                                {/* Avatar */}
                                <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-[#1E293B] shadow-lg overflow-hidden shrink-0 mt-[-80px] md:mt-[-100px]">
                                    <img
                                        src={profile.avatar_url || `https://ui-avatars.com/api/?name=${displayName}&background=random&color=fff&size=200`}
                                        alt={displayName}
                                        loading="lazy"
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                {/* Info */}
                                <div className="flex-1 w-full pb-2">
                                    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                                        <div>
                                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">{displayName}</h1>
                                            <p className="text-sm font-semibold text-green-500 mt-1">@{profile.username || displayName.toLowerCase().replace(/\s+/g, '')}</p>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-3 justify-center md:justify-end shrink-0">
                                            {isOwnProfile ? (
                                                <Link to="/settings" className="flex items-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all">
                                                    <Settings className="w-4 h-4" /> Edit Profile
                                                </Link>
                                            ) : (
                                                <button className="px-8 py-3 bg-green-500 text-white font-bold rounded-full hover:bg-green-600 active:scale-95 transition-all shadow-sm">
                                                    Follow
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bio & Details */}
                            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/50 flex flex-col md:flex-row gap-8 justify-between">
                                <div className="max-w-2xl text-center md:text-left">
                                    <p className="text-[#64748B] dark:text-[#94A3B8] text-base leading-relaxed mb-4">
                                        {profile.bio || "Passionate home cook exploring flavors from around the world. Love baking on weekends and trying out healthy weekday dinners! Sharing my journey one recipe at a time."}
                                    </p>

                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-y-2 gap-x-6 text-sm text-[#64748B] dark:text-[#94A3B8] font-medium">
                                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {profile.location || 'San Francisco, CA'}</span>
                                        <span className="flex items-center gap-1.5"><LinkIcon className="w-4 h-4" /> <a href="#" className="hover:text-green-500 transition-colors">{profile.website || 'myfoodblog.com'}</a></span>
                                        <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Joined {profile.created_at ? new Date(profile.created_at).getFullYear() : 'Recently'}</span>
                                    </div>
                                </div>

                                {/* Detailed Stats */}
                                <div className="flex items-center justify-center md:justify-end gap-6 sm:gap-10">
                                    <div className="text-center">
                                        <span className="block text-2xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9]">{createdRecipes.length}</span>
                                        <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">Recipes</span>
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-2xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9]">{stats.followers.toLocaleString()}</span>
                                        <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">Followers</span>
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-2xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9]">{stats.likes_received.toLocaleString()}</span>
                                        <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">Likes</span>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </Reveal>

                {/* --- Content Tabs --- */}
                <Reveal animation="zoom-in" delay={200}>
                    <div className="mb-10 px-2 overflow-x-auto no-scrollbar">
                        <nav className="flex gap-2 sm:gap-4 md:gap-8 min-w-max border-b border-slate-200 dark:border-slate-800" aria-label="Tabs">
                            <button
                                onClick={() => setActiveTab('created')}
                                className={`pb-4 px-2 relative font-bold text-[15px] transition-colors flex items-center gap-2 ${activeTab === 'created' ? 'text-[#0F172A] dark:text-white' : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'}`}
                            >
                                <ChefHat className={`w-5 h-5 ${activeTab === 'created' ? 'text-green-500' : ''}`} /> My Recipes
                                {activeTab === 'created' && (
                                    <span className="absolute bottom-0 left-0 w-full h-1 bg-green-500 rounded-t-full"></span>
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('saved')}
                                className={`pb-4 px-2 relative font-bold text-[15px] transition-colors flex items-center gap-2 ${activeTab === 'saved' ? 'text-[#0F172A] dark:text-white' : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'}`}
                            >
                                <Bookmark className={`w-5 h-5 ${activeTab === 'saved' ? 'text-green-500' : ''}`} /> Saved Recipes
                                {activeTab === 'saved' && (
                                    <span className="absolute bottom-0 left-0 w-full h-1 bg-green-500 rounded-t-full"></span>
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('liked')}
                                className={`pb-4 px-2 relative font-bold text-[15px] transition-colors flex items-center gap-2 ${activeTab === 'liked' ? 'text-[#0F172A] dark:text-white' : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'}`}
                            >
                                <Heart className={`w-5 h-5 ${activeTab === 'liked' ? 'text-rose-500' : ''}`} /> Liked Recipes
                                {activeTab === 'liked' && (
                                    <span className="absolute bottom-0 left-0 w-full h-1 bg-rose-500 rounded-t-full"></span>
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('plans')}
                                className={`pb-4 px-2 relative font-bold text-[15px] transition-colors flex items-center gap-2 ${activeTab === 'plans' ? 'text-[#0F172A] dark:text-white' : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'}`}
                            >
                                <CalendarDays className={`w-5 h-5 ${activeTab === 'plans' ? 'text-green-500' : ''}`} /> Meal Plans
                                {activeTab === 'plans' && (
                                    <span className="absolute bottom-0 left-0 w-full h-1 bg-green-500 rounded-t-full"></span>
                                )}
                            </button>
                        </nav>
                    </div>
                </Reveal>

                {/* --- Tab Content / Recipes Grid --- */}
                {displayedRecipes.length === 0 ? (
                    <Reveal animation="fade-in-up" delay={300}>
                        <div className="text-center py-24 bg-white dark:bg-[#1E293B] rounded-[2rem] border border-slate-200 dark:border-slate-800 border-dashed">
                            {activeTab === 'created' && <ChefHat className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-6" />}
                            {activeTab === 'saved' && <Bookmark className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-6" />}
                            {activeTab === 'liked' && <Heart className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-6" />}
                            {activeTab === 'plans' && <CalendarDays className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-6" />}

                            <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">
                                {activeTab === 'created' && 'No recipes crafted yet'}
                                {activeTab === 'saved' && 'No saved recipes'}
                                {activeTab === 'liked' && 'No liked recipes'}
                                {activeTab === 'plans' && 'No meal plans'}
                            </h3>
                            <p className="text-[#64748B] dark:text-[#94A3B8] mb-8 max-w-sm mx-auto">
                                {activeTab === 'created'
                                    ? (isOwnProfile ? "Get into the kitchen and share your first culinary creation with the community!" : "This chef hasn't shared any recipes yet.")
                                    : (isOwnProfile ? `Check out the feed and ${activeTab === 'saved' ? 'bookmark' : 'like'} some recipes.` : `This section is private to the user.`)}
                            </p>
                            {isOwnProfile && activeTab === 'created' && (
                                <Link to="/create-recipe" className="inline-flex items-center gap-2 px-8 py-3 bg-green-500 text-white font-bold rounded-full hover:bg-green-600 transition-all hover:-translate-y-1 active:scale-95 shadow-lg shadow-green-500/20">
                                    Create Recipe
                                </Link>
                            )}
                            {isOwnProfile && activeTab !== 'created' && (
                                <Link to="/recipes" className="inline-flex items-center gap-2 px-8 py-3 bg-[#0F172A] dark:bg-slate-700 text-white font-bold rounded-full hover:bg-slate-800 dark:hover:bg-slate-600 transition-all hover:-translate-y-1 active:scale-95 shadow-lg">
                                    Browse Recipes
                                </Link>
                            )}
                        </div>
                    </Reveal>
                ) : (
                    <div className="masonry-grid">
                        {displayedRecipes.map((recipe, index) => (
                            <Reveal key={`${recipe.id}-${index}`} animation="fade-in-up" delay={(index % 4) * 100}>
                                <div className="masonry-item">
                                    <RecipeCard recipe={recipe} />
                                </div>
                            </Reveal>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}
