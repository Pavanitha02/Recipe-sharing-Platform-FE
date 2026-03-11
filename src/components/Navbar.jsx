import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import {
    Search, Moon, Sun, User, Utensils, Menu, X,
    LogOut, Settings, Bookmark, ChefHat, Calendar
} from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);

    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsProfileDropdownOpen(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = async () => {
        await logout();
        window.location.href = '/';
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/recipes?q=${searchQuery}`);
            setSearchQuery('');
        }
    };

    return (
        <>
            <nav className={`fixed top-0 inset-x-0 z-[60] transition-all duration-300 border-b backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-900/60 ${scrolled
                ? 'bg-white/80 dark:bg-slate-900/80 border-slate-200/50 dark:border-slate-800/50 shadow-[0_4px_30px_rgba(0,0,0,0.05)] py-2.5'
                : 'bg-white/50 dark:bg-slate-900/50 border-transparent py-4'
                }`}
            >
                <div className="w-full mx-auto px-6 md:px-10 lg:px-20 xl:px-28">
                    <div className="flex justify-between items-center gap-4">

                        {/* Left: Logo */}
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                className="md:hidden p-2 -ml-2 text-slate-500 hover:text-green-500 dark:text-slate-400 focus:outline-none transition-colors"
                                onClick={() => setIsMobileMenuOpen(true)}
                            >
                                <Menu className="h-6 w-6" />
                            </button>

                            <Link to="/" className="flex items-center gap-2 group">
                                <div className="bg-green-500/10 dark:bg-green-500/20 p-2 rounded-xl group-hover:bg-green-500 group-hover:scale-105 transition-all duration-300">
                                    <Utensils className="h-5 w-5 text-green-600 dark:text-green-400 group-hover:text-white transition-colors" />
                                </div>
                                <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white hidden sm:block font-sans">
                                    Recipe<span className="text-green-500">Sharing</span>Platform
                                </span>
                            </Link>
                        </div>

                        {/* Center: Search Bar */}
                        <div className="flex-1 max-w-xl hidden md:block px-4 relative">
                            <form onSubmit={handleSearch} className="relative w-full group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Search className="h-4 w-4 text-slate-400 group-focus-within:text-green-500 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setShowSuggestions(e.target.value.length > 0);
                                    }}
                                    onFocus={() => setShowSuggestions(searchQuery.length > 0)}
                                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                    placeholder="Search recipes, ingredients, or chefs..."
                                    className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-green-500/50 focus:bg-white dark:focus:bg-slate-950 focus:ring-2 focus:ring-green-500/20 rounded-full text-sm outline-none transition-all text-slate-700 dark:text-slate-200 placeholder-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700/80"
                                />

                                {/* Suggestions Dropdown */}
                                {showSuggestions && (
                                    <div className="absolute top-full left-0 right-0 mt-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/50 dark:border-slate-800/50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="p-2">
                                            <p className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Trending Searches</p>
                                            <button type="button" onClick={() => { setSearchQuery('Healthy Pasta'); setShowSuggestions(false); navigate('/recipes?q=Healthy Pasta'); }} className="w-full text-left px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-green-500 rounded-xl transition-colors flex items-center justify-between group/item">
                                                <span>{searchQuery.toLowerCase() === 'h' ? <span className="text-green-500">H</span> : ''}ealthy Pasta</span>
                                                <Search className="h-3 w-3 text-slate-400 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                            </button>
                                            <button type="button" onClick={() => { setSearchQuery('Vegan Desserts'); setShowSuggestions(false); navigate('/recipes?q=Vegan Desserts'); }} className="w-full text-left px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-green-500 rounded-xl transition-colors flex items-center justify-between group/item">
                                                <span>{searchQuery.toLowerCase() === 'v' ? <span className="text-green-500">V</span> : ''}egan Desserts</span>
                                                <Search className="h-3 w-3 text-slate-400 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                            </button>
                                            <button type="button" onClick={() => { setSearchQuery('Quick Breakfast'); setShowSuggestions(false); navigate('/recipes?q=Quick Breakfast'); }} className="w-full text-left px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-green-500 rounded-xl transition-colors flex items-center justify-between group/item">
                                                <span>{searchQuery.toLowerCase() === 'q' ? <span className="text-green-500">Q</span> : ''}uick Breakfast</span>
                                                <Search className="h-3 w-3 text-slate-400 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                                            </button>
                                        </div>
                                        <div className="bg-slate-50/80 dark:bg-slate-800/50 backdrop-blur-sm p-3 border-t border-slate-200/50 dark:border-slate-800/50 text-center">
                                            <button type="submit" className="text-xs font-bold text-green-500 hover:text-green-600 transition-colors flex items-center justify-center gap-1 w-full p-1">
                                                See all results for "{searchQuery}"
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-1 sm:gap-3 shrink-0">

                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-full text-slate-500 border border-transparent hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 hover:scale-110 transition-all focus:outline-none"
                                aria-label="Toggle Dark Mode"
                            >
                                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                            </button>

                            <Link to="/recipes" className="hidden lg:flex items-center gap-2 px-4 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 transition-all font-bold text-sm rounded-full">
                                Browse
                            </Link>

                            <Link
                                to="/create"
                                className="hidden md:flex items-center gap-2 px-5 py-2 bg-green-500 dark:bg-green-400 text-white dark:text-slate-900 rounded-full text-sm font-bold flex-shrink-0 shadow-sm hover:bg-green-600 dark:hover:bg-green-500 hover:scale-105 hover:shadow-md transition-all"
                            >
                                <ChefHat className="h-4 w-4" /> <span>Create Recipe</span>
                            </Link>

                            {user ? (
                                <>
                                    <Link to="/favorites" className="hidden lg:block p-2 text-slate-500 hover:text-green-600 dark:text-slate-400 dark:hover:text-green-400 hover:scale-110 transition-all rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" title="Bookmarks">
                                        <Bookmark className="h-5 w-5" />
                                    </Link>

                                    <Link to="/meal-planner" className="hidden xl:block p-2 text-slate-500 hover:text-green-600 dark:text-slate-400 dark:hover:text-green-400 hover:scale-110 transition-all rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" title="Meal Planner">
                                        <Calendar className="h-5 w-5" />
                                    </Link>

                                    <div className="relative ml-1 sm:ml-2" ref={dropdownRef}>
                                        <button
                                            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                            className="flex items-center gap-2 focus:outline-none rounded-full ring-2 ring-transparent focus:ring-green-500 hover:scale-105 transition-all shadow-sm"
                                        >
                                            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 bg-green-100 shrink-0 select-none">
                                                <img src={`https://ui-avatars.com/api/?name=${user.name}&background=random&color=fff`} alt={user.name} loading="lazy" className="w-full h-full object-cover shadow-inner" />
                                            </div>
                                        </button>

                                        <div className={`absolute right-0 mt-3 w-56 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-200/50 dark:border-slate-800/50 transform origin-top-right transition-all duration-200 ${isProfileDropdownOpen ? 'scale-100 opacity-100 visible' : 'scale-95 opacity-0 invisible pointer-events-none'}`}>
                                            <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/50">
                                                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                                                <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{user.email}</p>
                                            </div>
                                            <div className="p-2 space-y-0.5">
                                                <Link to="/profile" className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-green-600 dark:hover:text-green-400 rounded-xl transition-colors" onClick={() => setIsProfileDropdownOpen(false)}>
                                                    <User className="h-4 w-4 text-slate-400" /> My Profile
                                                </Link>
                                                <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-green-600 dark:hover:text-green-400 rounded-xl transition-colors" onClick={() => setIsProfileDropdownOpen(false)}>
                                                    <Bookmark className="h-4 w-4 text-slate-400" /> Analytics
                                                </Link>
                                                <Link to="/settings" className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-green-600 dark:hover:text-green-400 rounded-xl transition-colors" onClick={() => setIsProfileDropdownOpen(false)}>
                                                    <Settings className="h-4 w-4 text-slate-400" /> Settings
                                                </Link>
                                            </div>
                                            <div className="p-2 border-t border-slate-200/50 dark:border-slate-800/50">
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                                                >
                                                    <LogOut className="h-4 w-4" /> Sign Out
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center gap-2 sm:gap-4 ml-2">
                                    <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-green-600 dark:text-slate-300 dark:hover:text-green-400 transition-colors">Log in</Link>
                                    <Link to="/signup" className="px-5 py-2 bg-green-500 dark:bg-green-400 text-white dark:text-slate-900 font-bold rounded-full shadow-sm hover:bg-green-600 dark:hover:bg-green-500 hover:scale-105 hover:shadow-md transition-all text-sm hidden sm:block">Sign up</Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile Sidebar Overlay */}
            <div className={`fixed inset-0 z-[100] md:hidden transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
                <div className="absolute inset-0 bg-slate-900/20 dark:bg-slate-950/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>

                <div className={`absolute top-0 left-0 bottom-0 w-[280px] max-w-[80vw] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[20px_0_40px_rgba(0,0,0,0.1)] flex flex-col transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="p-4 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 shrink-0">
                        <Link to="/" className="flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                            <div className="bg-green-500/10 dark:bg-green-500/20 p-1.5 rounded-lg">
                                <Utensils className="h-5 w-5 text-green-600 dark:text-green-400" />
                            </div>
                            <span className="font-extrabold text-lg text-slate-900 dark:text-white font-serif">RecipePlatform</span>
                        </Link>
                        <button onClick={() => setIsMobileMenuOpen(false)} className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/50 shrink-0">
                        <form onSubmit={(e) => { e.preventDefault(); setIsMobileMenuOpen(false); handleSearch(e); }} className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search recipes..."
                                className="w-full pl-9 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500 text-slate-900 dark:text-white placeholder-slate-500"
                            />
                        </form>
                    </div>

                    <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                        <Link to="/recipes" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                            <Search className="w-5 h-5 text-slate-400" /> Browse Recipes
                        </Link>

                        <Link to="/create" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-500/20 transition-colors">
                            <ChefHat className="w-5 h-5 mix-blend-multiply dark:mix-blend-screen" /> Create Recipe
                        </Link>

                        {user && (
                            <>
                                <div className="my-2 border-t border-slate-100 dark:border-slate-800 mx-2"></div>
                                <Link to="/meal-planner" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                    <Calendar className="w-5 h-5 text-slate-400" /> Meal Planner
                                </Link>
                                <Link to="/favorites" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                    <Bookmark className="w-5 h-5 text-slate-400" /> Bookmarks
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
                        {user ? (
                            <div className="space-y-3">
                                <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-2">
                                    <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 shrink-0 shadow-sm">
                                        <img src={`https://ui-avatars.com/api/?name=${user.name}&background=random&color=fff`} alt={user.name} loading="lazy" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                                        <p className="text-xs font-medium text-slate-500 truncate">View Profile</p>
                                    </div>
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center justify-center gap-2 py-3 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-700 dark:text-slate-300 hover:text-red-600 hover:border-red-200 transition-colors font-bold text-sm rounded-xl"
                                >
                                    <LogOut className="w-4 h-4" /> Sign Out
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-3 bg-green-500 dark:bg-green-400 text-white dark:text-slate-900 font-bold text-sm text-center rounded-xl shadow-sm hover:bg-green-600 dark:hover:bg-green-500 transition-colors">Sign Up</Link>
                                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm text-center rounded-xl transition-colors hover:bg-slate-50 dark:hover:bg-slate-700">Log In</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
