import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus, X, Image as ImageIcon, Video, ChefHat,
    Clock, Tag, AlertCircle, Loader2, List, FileText, UploadCloud
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { CATEGORIES } from '../utils/constants';
import api from '../api/axios';
import Reveal from '../components/Reveal';

export default function CreateRecipe() {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        time: '',
        category: CATEGORIES[0],
        videoUrl: ''
    });

    // Dynamic Lists State
    const [ingredients, setIngredients] = useState(['']);
    const [instructions, setInstructions] = useState(['']);
    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState('');

    // Media State
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    // Submission State
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);

    // --- Handlers ---
    const handleTextChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        if (error) setError('');
    };

    const handleFile = (file) => {
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('Only image files are allowed.');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                setError('Image must be under 5MB');
                return;
            }
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            if (error) setError('');
        }
    };

    const handleImageChange = (e) => {
        handleFile(e.target.files[0]);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    };

    const removeImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    // --- Dynamic Lists Handlers ---
    const updateListItem = (setter, index, value) => {
        setter(prev => {
            const newList = [...prev];
            newList[index] = value;
            return newList;
        });
    };

    const addListItem = (setter) => {
        setter(prev => [...prev, '']);
    };

    const removeListItem = (setter, index) => {
        setter(prev => prev.filter((_, i) => i !== index));
    };

    // --- Tags Handlers ---
    const handleTagKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const newTag = tagInput.trim().toLowerCase();
            if (newTag && !tags.includes(newTag) && tags.length < 5) {
                setTags(prev => [...prev, newTag]);
                setTagInput('');
            }
        }
    };

    const removeTag = (tagToRemove) => {
        setTags(prev => prev.filter(t => t !== tagToRemove));
    };


    // --- Submit Handler ---
    const validateForm = () => {
        if (!formData.title.trim()) return "Recipe title is required.";
        const validIngredients = ingredients.filter(i => i.trim());
        if (validIngredients.length === 0) return "At least one ingredient is required.";
        const validInstructions = instructions.filter(i => i.trim());
        if (validInstructions.length === 0) return "At least one instruction step is required.";
        // if (!imageFile) return "Recipe image is required."; // Disabled mandatory image check
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            setError("Please login to create a recipe.");
            return;
        }

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        setUploading(true);

        try {
            // Mocking the image URL for now
            const imageUrl = imagePreview ? 'placeholder_image_uploaded_url' : null;

            const payload = {
                title: formData.title,
                description: `Cooking time: ${formData.time || 'N/A'}\nCategory: ${formData.category}\nVideo URL: ${formData.videoUrl}`,
                ingredients: ingredients.filter(i => i.trim()).join('\n'),
                instructions: instructions.filter(i => i.trim()).join('\n'),
                image_url: imageUrl,
                tags: [...tags, formData.category.toLowerCase().replace(/[^a-z0-9]/g, '-')]
            };

            const response = await api.post('/recipes', payload);

            if (response.data.success) {
                navigate(`/recipe/${response.data.data.id}`);
            }

        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || err.message || 'An unexpected error occurred while saving the recipe.');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-[#F8FAFC] dark:bg-[#0F172A] min-h-screen py-10 transition-colors duration-200">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                <Reveal animation="fade-in-up">
                    <div className="mb-8 pl-2">
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
                            <div className="p-3 bg-green-500/10 rounded-2xl">
                                <ChefHat className="h-8 w-8 text-green-500" />
                            </div>
                            Create New Recipe
                        </h1>
                        <p className="mt-2 text-slate-600 dark:text-slate-400 font-medium">Share your culinary masterpiece with our growing platform of food lovers.</p>
                    </div>
                </Reveal>

                {error && (
                    <Reveal animation="fade-in-up">
                        <div className="mb-8 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700 dark:text-red-400 font-medium">{error}</p>
                        </div>
                    </Reveal>
                )}

                <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-[#1E293B] p-6 sm:p-10 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800">

                    <Reveal animation="fade-in-up" delay={100}>
                        {/* Section 1: Basic Info & Image */}
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

                            {/* Image Upload */}
                            <div className="lg:col-span-2 order-2 lg:order-1">
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Recipe Photo <span className="text-rose-500">*</span></label>

                                <div
                                    className={`relative group rounded-3xl overflow-hidden border-2 border-dashed aspect-[4/5] flex items-center justify-center transition-all ${isDragging ? 'border-green-500 bg-green-50 dark:bg-green-500/10 scale-[1.02] shadow-xl' : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-green-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {imagePreview ? (
                                        <>
                                            <img src={imagePreview} alt="Preview" loading="lazy" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                                <button type="button" onClick={(e) => { e.stopPropagation(); removeImage(); }} className="bg-white hover:bg-rose-500 hover:text-white text-slate-800 p-4 rounded-full transition-all hover:scale-110 shadow-lg active:scale-95">
                                                    <X className="h-6 w-6" strokeWidth={2.5} />
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center p-6 transition-transform group-hover:-translate-y-2 cursor-pointer">
                                            <div className={`h-20 w-20 rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 border transition-colors ${isDragging ? 'bg-green-100 border-green-200 dark:bg-green-900/40 dark:border-green-800' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700'}`}>
                                                <UploadCloud className={`h-10 w-10 ${isDragging ? 'text-green-600 dark:text-green-400' : 'text-slate-400 group-hover:text-green-500'}`} />
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">Upload Photo</h3>
                                            <p className="text-sm text-slate-500 font-medium">Drag & drop or click</p>
                                            <div className="mt-5 inline-block px-3 py-1 bg-slate-200 dark:bg-slate-700 rounded-full text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                                                Max 5MB (JPG, PNG)
                                            </div>
                                        </div>
                                    )}
                                    {/* Hidden File Input */}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg, image/png, image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </div>
                            </div>

                            {/* Basic Info */}
                            <div className="lg:col-span-3 order-1 lg:order-2 space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Recipe Title <span className="text-rose-500">*</span></label>
                                    <input
                                        name="title"
                                        type="text"
                                        value={formData.title}
                                        onChange={handleTextChange}
                                        placeholder="e.g., Classic Homemade Pizza"
                                        className="block w-full px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-lg focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 transition-all font-bold shadow-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Cooking Time</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <Clock className="h-5 w-5 text-slate-400 group-focus-within:text-green-500 transition-colors" />
                                            </div>
                                            <input
                                                name="time"
                                                type="text"
                                                value={formData.time}
                                                onChange={handleTextChange}
                                                placeholder="e.g., 45 mins"
                                                className="block w-full pl-12 pr-4 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 transition-all shadow-sm font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Category</label>
                                        <select
                                            name="category"
                                            value={formData.category}
                                            onChange={handleTextChange}
                                            className="block w-full px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white transition-all cursor-pointer font-bold shadow-sm appearance-none"
                                        >
                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Video URL (Optional)</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Video className="h-5 w-5 text-slate-400 group-focus-within:text-green-500 transition-colors" />
                                        </div>
                                        <input
                                            name="videoUrl"
                                            type="url"
                                            value={formData.videoUrl}
                                            onChange={handleTextChange}
                                            placeholder="https://youtube.com/watch?v=..."
                                            className="block w-full pl-12 pr-4 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 transition-all shadow-sm font-medium"
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>
                    </Reveal>

                    <Reveal animation="fade-in-up" delay={200}>
                        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 mt-8"></div>
                        {/* Section 2: Ingredients */}
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
                                    <List className="h-5 w-5 text-green-500" />
                                </div>
                                <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-white">Ingredients <span className="text-rose-500">*</span></h3>
                            </div>
                            <div className="space-y-3">
                                {ingredients.map((ing, i) => (
                                    <div key={i} className="flex gap-3 group items-center">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold shrink-0 shadow-inner group-focus-within:bg-green-50 dark:group-focus-within:bg-green-500/20 group-focus-within:text-green-500 transition-colors">
                                            {i + 1}
                                        </div>
                                        <input
                                            type="text"
                                            value={ing}
                                            onChange={(e) => updateListItem(setIngredients, i, e.target.value)}
                                            placeholder="e.g., 2 cups all-purpose flour"
                                            className="flex-1 px-5 py-3 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 transition-all shadow-sm font-medium"
                                        />
                                        {ingredients.length > 1 && (
                                            <button type="button" onClick={() => removeListItem(setIngredients, i)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-400 hover:text-white hover:bg-rose-500 active:scale-95 transition-all shrink-0">
                                                <X className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => addListItem(setIngredients)}
                                    className="mt-4 flex items-center gap-2 text-sm font-bold text-green-600 dark:text-green-400 hover:text-white dark:hover:text-white hover:bg-green-500 dark:hover:bg-green-500 transition-colors px-4 py-2 rounded-xl active:scale-95 ml-11"
                                >
                                    <Plus className="h-4 w-4" /> Add Ingredient
                                </button>
                            </div>
                        </div>
                    </Reveal>

                    <Reveal animation="fade-in-up" delay={300}>
                        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 mt-8"></div>
                        {/* Section 3: Instructions */}
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
                                    <FileText className="h-5 w-5 text-green-500" />
                                </div>
                                <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-white">Instructions <span className="text-rose-500">*</span></h3>
                            </div>
                            <div className="space-y-4">
                                {instructions.map((inst, i) => (
                                    <div key={i} className="flex gap-3 items-start group">
                                        <div className="mt-1 h-8 w-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-md">
                                            {i + 1}
                                        </div>
                                        <textarea
                                            value={inst}
                                            onChange={(e) => updateListItem(setInstructions, i, e.target.value)}
                                            placeholder="Explain this step..."
                                            rows={2}
                                            className="flex-1 px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 transition-all resize-y min-h-[60px] shadow-sm font-medium"
                                        />
                                        {instructions.length > 1 && (
                                            <button type="button" onClick={() => removeListItem(setInstructions, i)} className="p-2 mt-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-400 hover:text-white hover:bg-rose-500 active:scale-95 transition-all shrink-0">
                                                <X className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => addListItem(setInstructions)}
                                    className="mt-4 flex items-center gap-2 text-sm font-bold text-green-600 dark:text-green-400 hover:text-white dark:hover:text-white hover:bg-green-500 dark:hover:bg-green-500 transition-colors px-4 py-2 rounded-xl active:scale-95 ml-11"
                                >
                                    <Plus className="h-4 w-4" /> Add Step
                                </button>
                            </div>
                        </div>
                    </Reveal>

                    <Reveal animation="fade-in-up" delay={400}>
                        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-8 mt-8"></div>
                        {/* Section 4: Tags */}
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
                                    <Tag className="h-5 w-5 text-green-500" />
                                </div>
                                <h3 className="text-xl font-extrabold text-[#0F172A] dark:text-white">Tags (Optional)</h3>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-inner">
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {tags.map((t, i) => (
                                        <span key={i} className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 text-sm font-bold rounded-full border border-green-200 dark:border-green-500/30">
                                            #{t}
                                            <button type="button" onClick={() => removeTag(t)} className="text-green-500 hover:text-rose-500 focus:outline-none transition-colors">
                                                <X className="h-3.5 w-3.5" strokeWidth={3} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={handleTagKeyDown}
                                    placeholder={tags.length < 5 ? "Type a tag and press Enter (e.g., vegan, dessert)" : "Maximum 5 tags reached"}
                                    disabled={tags.length >= 5}
                                    className="block w-full px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 transition-all disabled:opacity-50 shadow-sm font-medium"
                                />
                                <p className="text-xs text-slate-500 mt-3 font-semibold">Add up to 5 tags to help others find your recipe.</p>
                            </div>
                        </div>
                    </Reveal>

                    {/* Submit Action */}
                    <Reveal animation="fade-in-up" delay={500}>
                        <div className="pt-8 mt-8 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-end gap-4">
                            <button type="button" onClick={() => navigate(-1)} className="px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all text-sm">
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={uploading}
                                className="px-10 py-4 bg-green-500 text-white font-extrabold rounded-full shadow-[0_8px_16px_0_rgba(34,197,94,0.3)] hover:shadow-[0_12px_24px_rgba(34,197,94,0.4)] hover:bg-green-600 hover:-translate-y-1 active:scale-95 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:-translate-y-0 flex items-center gap-2 text-sm"
                            >
                                {uploading ? (
                                    <><Loader2 className="animate-spin h-5 w-5" /> Publishing...</>
                                ) : (
                                    'Publish Recipe'
                                )}
                            </button>
                        </div>
                    </Reveal>

                </form>
            </div>
        </div>
    );
}
