import { Link } from 'react-router-dom';
import { Utensils, Github, Instagram, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-[#0F172A] text-slate-300 pt-16 pb-8 mt-auto border-t border-slate-800">
            <div className="w-full mx-auto px-6 md:px-10 lg:px-20 xl:px-28">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-12">

                    <div className="md:col-span-1">
                        <Link to="/" className="flex items-center gap-2 mb-4 group">
                            <div className="bg-green-500/10 p-2 rounded-xl group-hover:bg-green-500 transition-colors duration-300">
                                <Utensils className="h-5 w-5 text-green-400 group-hover:text-white transition-colors" />
                            </div>
                            <span className="font-bold text-lg tracking-tight text-white">
                                Recipe Sharing Platform
                            </span>
                        </Link>
                        <p className="text-slate-400 text-sm mb-6 max-w-sm">
                            A community platform where food lovers share and discover recipes from around the world.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold text-white mb-4 text-lg">Explore</h3>
                        <ul className="space-y-3">
                            <li><Link to="/recipes" className="text-sm text-slate-400 hover:text-green-400 hover:translate-x-1 inline-block transition-all">Browse Recipes</Link></li>
                            <li><Link to="/recipes?sort=popular" className="text-sm text-slate-400 hover:text-green-400 hover:translate-x-1 inline-block transition-all">Popular Recipes</Link></li>
                            <li><Link to="/community" className="text-sm text-slate-400 hover:text-green-400 hover:translate-x-1 inline-block transition-all">Community</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold text-white mb-4 text-lg">Platform</h3>
                        <ul className="space-y-3">
                            <li><Link to="/create" className="text-sm text-slate-400 hover:text-green-400 hover:translate-x-1 inline-block transition-all">Create Recipe</Link></li>
                            <li><Link to="/favorites" className="text-sm text-slate-400 hover:text-green-400 hover:translate-x-1 inline-block transition-all">Bookmarks</Link></li>
                            <li><Link to="/meal-planner" className="text-sm text-slate-400 hover:text-green-400 hover:translate-x-1 inline-block transition-all">Meal Planner</Link></li>
                            <li><Link to="/dashboard" className="text-sm text-slate-400 hover:text-green-400 hover:translate-x-1 inline-block transition-all">Analytics</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold text-white mb-4 text-lg">Social</h3>
                        <div className="flex gap-4">
                            <a href="#" className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-green-500 hover:-translate-y-1 transition-all"><Github className="h-5 w-5" /></a>
                            <a href="#" className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-pink-500 hover:-translate-y-1 transition-all"><Instagram className="h-5 w-5" /></a>
                            <a href="#" className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-blue-400 hover:-translate-y-1 transition-all"><Twitter className="h-5 w-5" /></a>
                            <a href="#" className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white hover:bg-blue-600 hover:-translate-y-1 transition-all"><Linkedin className="h-5 w-5" /></a>
                        </div>
                    </div>

                </div>

                <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-slate-400 text-center md:text-left">
                        &copy; 2026 Recipe Sharing Platform — Built for food lovers.
                    </p>
                </div>
            </div>
        </footer>
    );
}
