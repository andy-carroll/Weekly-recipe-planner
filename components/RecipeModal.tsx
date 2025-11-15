import React, { useEffect, useRef, useState } from 'react';
import type { Meal } from '../types';
import { CloseIcon, ShareIcon, StarIcon, TimeIcon, SpinnerIcon } from './Icons';

interface RecipeModalProps {
  meal: Meal | null;
  onClose: () => void;
  isFavorited: boolean;
  onToggleFavorite: (meal: Meal) => void;
  isLoadingImage: boolean;
}

const RecipeModal: React.FC<RecipeModalProps> = ({ meal, onClose, isFavorited, onToggleFavorite, isLoadingImage }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [buttonText, setButtonText] = useState('Share Recipe');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (meal) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'hidden';
      setButtonText('Share Recipe'); // Reset button text
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'auto';
    };
  }, [meal, onClose]);
  
  if (!meal) {
    return null;
  }

  const handleShare = async () => {
    if (!meal) return;
  
    const formattedInstructions = meal.instructions.map((step, index) => `${index + 1}. ${step}`).join('\n');
    
    const shareText = `
Recipe: ${meal.name}
  
${meal.description}

Cooking Time: ${meal.cookingTime} minutes
  
Ingredients:
${meal.ingredients.map(i => `- ${i}`).join('\n')}
  
Instructions:
${formattedInstructions}
    `.trim();
  
    const shareData = {
      title: `Recipe: ${meal.name}`,
      text: shareText,
    };
  
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else {
      // Fallback to copying to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        setButtonText('Copied!');
        setTimeout(() => setButtonText('Share Recipe'), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
        alert('Failed to copy recipe to clipboard.');
      }
    }
  };


  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-title"
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="relative">
            {isLoadingImage ? (
                <div className="w-full h-48 bg-stone-100 flex flex-col items-center justify-center text-stone-500">
                    <SpinnerIcon className="w-12 h-12 animate-spin text-orange-800" />
                    <span className="mt-2 text-sm font-semibold">Generating Image...</span>
                </div>
            ) : meal.imageUrl ? (
                <img src={meal.imageUrl} alt={meal.name} className="w-full h-48 object-cover" />
            ) : (
                <div className="w-full h-48 bg-stone-100 flex items-center justify-center text-stone-400">
                    <span>No Image</span>
                </div>
            )}
             <button
                onClick={onClose}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/50 text-white hover:bg-black/75 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-white"
                aria-label="Close recipe details"
            >
                <CloseIcon className="w-6 h-6" />
            </button>
        </div>

        <header className="p-6 border-b border-stone-200">
          <div>
            <h2 id="recipe-title" className="text-2xl md:text-3xl font-bold text-stone-900">{meal.name}</h2>
            <p className="text-stone-600 mt-1">{meal.description}</p>
            {meal.cookingTime > 0 && (
                <div className="flex items-center text-stone-600 mt-3 text-sm">
                    <TimeIcon className="w-5 h-5 mr-1.5 text-green-700" />
                    <span><strong>Cooking Time:</strong> {meal.cookingTime} minutes</span>
                </div>
            )}
          </div>
        </header>
        
        <main className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <h3 className="text-xl font-semibold text-green-800 mb-3">Ingredients</h3>
              <ul className="list-disc list-inside space-y-1 text-stone-700">
                {meal.ingredients.map((ingredient, index) => (
                  <li key={index}>{ingredient}</li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-2">
              <h3 className="text-xl font-semibold text-green-800 mb-3">Instructions</h3>
              <ol className="list-decimal list-inside space-y-3 text-stone-700 leading-relaxed">
                {meal.instructions.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </main>

        <footer className="p-4 bg-stone-50 border-t border-stone-200 rounded-b-2xl flex items-center gap-3 mt-auto">
          <button
            onClick={() => onToggleFavorite(meal)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 font-semibold rounded-lg focus:outline-none focus:ring-4 transition-all duration-300 ${
              isFavorited
                ? 'bg-amber-100 text-amber-600 hover:bg-amber-200 focus:ring-amber-300'
                : 'bg-stone-200 text-stone-700 hover:bg-stone-300 focus:ring-stone-300'
            }`}
            aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
          >
            <StarIcon solid={isFavorited} className={`w-5 h-5 ${isFavorited ? 'text-amber-500' : 'text-stone-500'}`} />
            <span>{isFavorited ? 'Favorited' : 'Favorite'}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-stone-700 text-white font-semibold rounded-lg hover:bg-stone-800 focus:outline-none focus:ring-4 focus:ring-stone-400 transition-all duration-300"
            aria-label="Share this recipe"
          >
            <ShareIcon className="w-5 h-5" />
            <span>{buttonText}</span>
          </button>
        </footer>
      </div>
    </div>
  );
};

export default RecipeModal;