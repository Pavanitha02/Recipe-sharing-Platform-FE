import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    Calendar, ChevronLeft, ChevronRight, Plus,
    Trash2, Save, Search, X, Loader2, Utensils
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function MealPlanner() {
    const { user } = useAuth();

    // State
    const [plannerData, setPlannerData] = useState({}); // { "Monday-Breakfast": { recipe } }
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Selection Modal State
    const [activeSlot, setActiveSlot] = useState(null); // { day, type }
    const [searchQuery, setSearchQuery] = useState('');
    const [availableRecipes, setAvailableRecipes] = useState([]);
    const [searching, setSearching] = useState(false);

    // Load Initial Data (Mocking backend load for now, you'd typically save this to a 'meal_plans' table)
    useEffect(() => {
        if (!user) return;

        const loadPlan = async () => {
            setLoading(true);
            try {
                // In a real app, query: supabase.from('meal_plans').select('*').eq('user_id', user.id)
                // For now, checking local storage as a quick persistent mock, though backend is preferred.
                const saved = localStorage.getItem(`meal_plan_${user.id}`);
                if (saved) {
                    setPlannerData(JSON.parse(saved));
                }
            } catch (e) {
                console.error("Failed to load plan", e);
            } finally {
                setLoading(false);
            }
        };

        loadPlan();
    }, [user]);

    // Fetch recipes for the selection modal
    useEffect(() => {
        if (!activeSlot) return;

        const fetchRecipes = async () => {
            setSearching(true);
            try {
                await new Promise(r => setTimeout(r, 400));

                let recipes = [
                    { id: '1', title: 'Avocado Toast', image_url: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=800', time: '10 mins', category: 'Breakfast' },
                    { id: '2', title: 'Spicy Noodles', image_url: 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=800', time: '20 mins', category: 'Lunch' },
                    { id: '3', title: 'Blueberry Pancakes', image_url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=800', time: '30 mins', category: 'Breakfast' }
                ];

                if (searchQuery.trim().length > 0) {
                    recipes = recipes.filter(r => r.title.toLowerCase().includes(searchQuery.toLowerCase()));
                }

                setAvailableRecipes(recipes);
            } catch (err) {
                console.error("Error fetching recipes for planner:", err);
            } finally {
                setSearching(false);
            }
        };

        fetchRecipes();
    }, [activeSlot, searchQuery, user]);

    // Handlers
    const handleSavePlan = async () => {
        if (!user) return;
        setSaving(true);
        try {
            // Typically: Upsert to 'meal_plans' table
            // e.g. await supabase.from('meal_plans').upsert({ user_id: user.id, plan_data: plannerData });

            // Mock save to local storage for demonstration
            localStorage.setItem(`meal_plan_${user.id}`, JSON.stringify(plannerData));

            // Artificial delay for UX
            await new Promise(r => setTimeout(r, 800));
            alert("Meal plan saved successfully!");
        } catch (e) {
            alert("Failed to save meal plan.");
        } finally {
            setSaving(false);
        }
    };

    const assignRecipe = (recipe) => {
        if (!activeSlot) return;
        const key = `${activeSlot.day}-${activeSlot.type}`;
        setPlannerData(prev => ({ ...prev, [key]: recipe }));
        setActiveSlot(null);
        setSearchQuery('');
    };

    const removeRecipe = (day, type, e) => {
        e.stopPropagation();
        const key = `${day}-${type}`;
        setPlannerData(prev => {
            const newData = { ...prev };
            delete newData[key];
            return newData;
        });
    };

    const clearDay = (day) => {
        if (!window.confirm(`Clear all meals for ${day}?`)) return;
        setPlannerData(prev => {
            const newData = { ...prev };
            MEAL_TYPES.forEach(t => delete newData[`${day}-${t}`]);
            return newData;
        });
    };

    if (!user) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
                <Calendar className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Plan your week</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-sm">Log in to organize your weekly meals, drag and drop recipes, and auto-generate grocery lists.</p>
                <Link to="/login" className="px-6 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors font-medium">Log In</Link>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Loader2 className="w-12 h-12 animate-spin text-brand-500" />
            </div>
        );
    }

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8 transition-colors duration-200">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-8 border-b border-slate-200 dark:border-slate-800/60">
                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-brand-500 text-white rounded-xl shadow-sm">
                                <Calendar className="h-6 w-6" />
                            </div>
                            <span className="px-3 py-1 bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 text-xs font-black uppercase tracking-widest rounded-full border border-brand-200/50 dark:border-brand-500/20">
                                This Week
                            </span>
                        </div>
                        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white font-serif tracking-tight leading-tight">
                            Weekly Meal Planner
                        </h1>
                        <p className="mt-3 text-lg text-slate-600 dark:text-slate-400 font-medium max-w-2xl">
                            Drag, drop, and organize your cooking schedule for the week ahead with ease.
                        </p>
                    </div>

                    <button
                        onClick={handleSavePlan}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-brand-500 text-white font-bold rounded-xl hover:bg-brand-600 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:-translate-y-0 shadow-sm shrink-0"
                    >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        Save Plan
                    </button>
                </div>

                {/* Planner Grid (Vertical Cards) */}
                <div className="space-y-8 pb-10">
                    {DAYS.map((day, dayIndex) => {
                        const isToday = dayIndex === 0; // Mock highlight for Monday (or today)

                        return (
                            <div key={day} className={`bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border ${isToday ? 'border-brand-300 dark:border-brand-700/50 shadow-brand-500/10' : 'border-slate-200 dark:border-slate-800'} overflow-hidden flex flex-col xl:flex-row transition-all`}>

                                {/* Header / Day Label */}
                                <div className={`p-6 xl:w-48 xl:shrink-0 flex xl:flex-col items-center xl:items-start justify-between border-b xl:border-b-0 xl:border-r ${isToday ? 'bg-brand-50/50 dark:bg-brand-900/10 border-brand-200 dark:border-brand-800/50' : 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800'}`}>
                                    <div>
                                        {isToday && <span className="text-xs font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-1 block">Today</span>}
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white font-serif">{day}</h3>
                                    </div>
                                    <button
                                        onClick={() => clearDay(day)}
                                        className="text-xs font-bold text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors bg-white dark:bg-slate-800 xl:bg-transparent px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 xl:border-0 hover:border-red-200 dark:hover:border-red-900/50 xl:mt-auto"
                                    >
                                        Clear Day
                                    </button>
                                </div>

                                {/* Meal Slots Grid */}
                                <div className="p-4 sm:p-6 flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {MEAL_TYPES.map(type => {
                                        const key = `${day}-${type}`;
                                        const recipe = plannerData[key];

                                        return (
                                            <div key={key} className="flex flex-col min-h-[140px]">
                                                {/* Meal Type Label */}
                                                <div className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 px-1">
                                                    {type}
                                                </div>

                                                {recipe ? (
                                                    // Populated Active Card
                                                    <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-2.5 shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-brand-300 dark:hover:border-brand-700 transition-all group/card relative overflow-hidden flex flex-col cursor-grab active:cursor-grabbing">
                                                        <div className="flex gap-3 h-full items-start">
                                                            <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 shadow-inner">
                                                                <img src={recipe.image_url || recipe.image} alt={recipe.title} loading="lazy" className="w-full h-full object-cover" />
                                                            </div>
                                                            <div className="flex-1 min-w-0 py-0.5">
                                                                <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug mb-1 pr-4">{recipe.title}</h4>
                                                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{recipe.time || '25 min'}</p>
                                                            </div>
                                                        </div>

                                                        {/* Hover Action Blur Overlay */}
                                                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] opacity-0 group-hover/card:opacity-100 transition-opacity flex items-center justify-center gap-3 rounded-2xl">
                                                            <Link to={`/recipe/${recipe.id}`} className="p-2 bg-white text-slate-900 rounded-full hover:scale-110 shadow-lg transition-transform" title="View Recipe"><Utensils className="w-4 h-4" /></Link>
                                                            <button onClick={(e) => removeRecipe(day, type, e)} className="p-2 bg-red-500 text-white rounded-full hover:scale-110 shadow-lg transition-transform" title="Remove"><Trash2 className="w-4 h-4" /></button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    // Empty Dropzone State
                                                    <div
                                                        onClick={() => setActiveSlot({ day, type })}
                                                        className="flex-1 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/10 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-2 cursor-pointer hover:border-brand-400 dark:hover:border-brand-600 hover:bg-brand-50/30 dark:hover:bg-brand-900/20 hover:text-brand-600 dark:hover:text-brand-400 group transition-all"
                                                    >
                                                        <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-brand-100 dark:group-hover:bg-brand-900/50 transition-colors">
                                                            <Plus className="w-5 h-5" />
                                                        </div>
                                                        <span className="text-xs font-bold uppercase tracking-wider">Add Meal</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* --- Recipe Selection Modal --- */}
            {activeSlot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
                    <div className="absolute inset-0" onClick={() => setActiveSlot(null)}></div>

                    <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-slide-up border border-slate-200/50 dark:border-slate-700/50">

                        {/* Modal Header */}
                        <div className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white font-serif mb-1">Select {activeSlot.type}</h3>
                                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">For {activeSlot.day}</p>
                            </div>
                            <button onClick={() => setActiveSlot(null)} className="p-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                                <input
                                    type="text"
                                    autoFocus
                                    placeholder="Search your saved recipes..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-800 border-2 border-transparent focus:border-brand-500 rounded-2xl outline-none text-slate-900 dark:text-white transition-all shadow-sm focus:shadow-md text-lg placeholder-slate-400"
                                />
                            </div>
                        </div>

                        {/* Recipe List */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                            {searching ? (
                                <div className="py-20 flex flex-col items-center gap-4"><Loader2 className="w-10 h-10 animate-spin text-brand-500" /> <span className="font-bold text-slate-500">Searching recipes...</span></div>
                            ) : availableRecipes.length === 0 ? (
                                <div className="text-center py-20 px-4">
                                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Utensils className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                                    </div>
                                    <p className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-2">No recipes found.</p>
                                    <p className="text-slate-500 dark:text-slate-400 font-medium">Try a different search term or add more recipes to your favorites!</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {availableRecipes.map(recipe => (
                                        <div
                                            key={recipe.id}
                                            onClick={() => assignRecipe(recipe)}
                                            className="flex items-center gap-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 cursor-pointer transition-all group hover:shadow-md"
                                        >
                                            <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-200 shrink-0 shadow-sm border border-slate-200/50 dark:border-slate-700/50">
                                                <img src={recipe.image_url || recipe.image} alt={recipe.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            </div>
                                            <div className="flex-1 min-w-0 pr-4">
                                                <h4 className="font-black text-lg text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors mb-1">{recipe.title}</h4>
                                                <div className="flex items-center gap-3 text-xs font-bold text-slate-500 uppercase tracking-widest">
                                                    <span>{recipe.time || '25 min'}</span>
                                                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                                    <span className="text-brand-600 dark:text-brand-400">{recipe.category || 'Recipe'}</span>
                                                </div>
                                            </div>
                                            <button className="hidden sm:flex items-center justify-center w-10 h-10 bg-white dark:bg-slate-700 text-slate-400 dark:text-slate-300 rounded-full group-hover:bg-brand-500 group-hover:text-white dark:group-hover:bg-brand-500 shadow-sm transition-all transform group-hover:scale-110">
                                                <Plus className="w-6 h-6" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
