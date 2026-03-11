import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function EditRecipe({ user }) {
    const { id } = useParams();
    const [title, setTitle] = useState('');
    const [ingredients, setIngredients] = useState(['']);
    const [instructions, setInstructions] = useState(['']);
    const [time, setTime] = useState('25 mins');
    const [tagsInput, setTagsInput] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [existingImage, setExistingImage] = useState('');
    const [uploading, setUploading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRecipe = async () => {
            // Mock Recipe Fetch
            const recipeData = {
                id,
                title: 'Mock Recipe Title',
                user_id: user?.id,
                description: 'Ingredient 1\nIngredient 2',
                instructions: 'Step 1\nStep 2',
                time: '25 mins',
                image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1600&q=80'
            };

            if (recipeData) {
                if (user && recipeData.user_id !== user.id) {
                    alert('You can only edit your own recipes.');
                    navigate(`/recipe/${id}`);
                    return;
                }
                setTitle(recipeData.title || '');
                setIngredients(recipeData.description ? recipeData.description.split('\n') : []);
                setInstructions(recipeData.instructions ? recipeData.instructions.split('\n') : []);
                setTime(recipeData.time || '25 mins');
                setExistingImage(recipeData.image_url || recipeData.image || '');
            }
        };
        if (user) {
            fetchRecipe();
        }
    }, [id, user, navigate]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
        }
    };

    const handleSave = async () => {
        if (!user) return alert("Please login to edit recipes");
        if (!title) return alert("Please provide a title");

        setUploading(true);

        try {
            // Mock API Saving Delay
            await new Promise(r => setTimeout(r, 1000));
            // Tags updating logic could go here
            navigate(`/recipe/${id}`);
        } catch (error) {
            console.error(error);
            alert("Error saving recipe.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="detail-layout">
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>
                        <input type="text" placeholder="Recipe Title..." value={title} onChange={e => setTitle(e.target.value)} style={{ fontSize: '2.5rem', border: 'none', width: '100%', outline: 'none' }} />
                    </h1>

                    <div style={{ display: 'flex', gap: '24px', color: 'var(--text-secondary)', marginBottom: '32px', alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>By: {user?.name}</span>
                        <input type="text" placeholder="Time (e.g. 25 mins)" value={time} onChange={e => setTime(e.target.value)} style={{ border: 'none', borderBottom: '1px solid var(--border)' }} />
                    </div>

                    <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Ingredients</h3>
                    <div className="input-group">
                        <textarea value={ingredients.join('\n')} placeholder="- 200g fettucine..." rows="4" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }} onChange={e => setIngredients(e.target.value.split('\n'))}></textarea>
                    </div>

                    <h3 style={{ fontSize: '1.5rem', marginBottom: '16px', marginTop: '32px' }}>Instructions</h3>
                    <div className="input-group">
                        <textarea value={instructions.join('\n')} placeholder="Line 1: Boil water..." rows="4" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }} onChange={e => setInstructions(e.target.value.split('\n'))}></textarea>
                    </div>

                    <button className="auth-btn" onClick={handleSave} disabled={uploading}>{uploading ? 'Saving...' : 'Update Recipe'}</button>
                </div>

                <div>
                    {existingImage && !imageFile && (
                        <img src={existingImage} alt="Current" loading="lazy" className="w-full h-auto object-cover rounded-xl mb-4" />
                    )}
                    <label className="upload-box" style={{ display: 'block', cursor: 'pointer' }}>
                        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                        <p>{imageFile ? imageFile.name : 'Click to Upload New Photo'}</p>
                    </label>

                    <div style={{ marginTop: '24px', padding: '16px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                        <span style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Tags</span>
                        <input type="text" placeholder="vegan, dessert, quick (comma separated)" value={tagsInput} onChange={e => setTagsInput(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)' }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
