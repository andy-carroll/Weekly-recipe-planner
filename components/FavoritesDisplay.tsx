import React from 'react';
import type { Meal } from '../types';
import { StarIcon } from './Icons';
import RecipeModal from './RecipeModal';

interface FavoritesDisplayProps {
    favorites: Meal[];
    onToggleFavorite: (meal: Meal) => void;
    onViewRecipe: (meal: Meal) => void;
    selectedMeal: Meal | null;
    onCloseModal: () => void;
    isImageLoading: boolean;
}

const FavoriteMealCard: React.FC<{
    meal: Meal;
    onToggleFavorite: (meal: Meal) => void;
    onViewRecipe: (meal: Meal) => void;
}> = ({ meal, onToggleFavorite, onViewRecipe }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-stone-200 flex flex-col group hover:-translate-y-1 overflow-hidden">
            <div className="relative">
                <div onClick={() => onViewRecipe(meal)} className="cursor-pointer">
                    {meal.imageUrl ? (
                        <img src={meal.imageUrl} alt={meal.name} className="w-full h-40 object-cover" />
                    ) : (
                        <div className="w-full h-40 bg-stone-100 flex items-center justify-center text-stone-400">
                            <span className="text-sm">View to generate image</span>
                        </div>
                    )}
                </div>
                 <button
                    onClick={() => onToggleFavorite(meal)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors duration-200"
                    aria-label={`Remove ${meal.name} from favorites`}
                >
                    <StarIcon solid={true} className="w-6 h-6 text-amber-400" />
                </button>
            </div>
            <div className="p-4 flex flex-col flex-grow" onClick={() => onViewRecipe(meal)} >
                <h3 className="font-bold text-stone-800 text-lg">{meal.name}</h3>
                <p className="text-sm text-stone-600 mt-1 flex-grow">{meal.description}</p>
            </div>
        </div>
    );
};


const FavoritesDisplay: React.FC<FavoritesDisplayProps> = ({
    favorites,
    onToggleFavorite,
    onViewRecipe,
    selectedMeal,
    onCloseModal,
    isImageLoading
}) => {
    return (
        <>
            <div className="w-full">
                <h2 className="text-3xl font-bold text-stone-800 text-center mb-8">My Favorite Recipes</h2>

                {favorites.length === 0 ? (
                    <div className="mt-12 text-center text-stone-500 bg-stone-100 p-8 rounded-lg">
                        <p className="text-xl">You haven't favorited any recipes yet.</p>
                        <p>Click the star icon on any recipe in your meal plan to save it here!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favorites.map(meal => (
                           <FavoriteMealCard 
                             key={meal.name}
                             meal={meal}
                             onToggleFavorite={onToggleFavorite}
                             onViewRecipe={onViewRecipe}
                           />
                        ))}
                    </div>
                )}
            </div>
            <RecipeModal
                meal={selectedMeal}
                onClose={onCloseModal}
                isFavorited={selectedMeal ? favorites.some(fav => fav.name === selectedMeal.name) : false}
                onToggleFavorite={onToggleFavorite}
                isLoadingImage={isImageLoading}
            />
        </>
    );
};

export default FavoritesDisplay;