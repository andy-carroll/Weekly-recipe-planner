import React from 'react';
import type { DailyPlan, Meal } from '../types';
import { DAYS_OF_WEEK } from '../constants';
import { DownloadIcon, StarIcon, RefreshIcon, SpinnerIcon } from './Icons';
import { exportMealPlanToPdf } from '../services/pdfService';
import RecipeModal from './RecipeModal';

interface MealPlanDisplayProps {
  mealPlan: DailyPlan[] | null;
  isLoading: boolean;
  isReplacing: { day: string; mealType: string } | null;
  onReplaceMeal: (day: string, mealType: 'breakfast' | 'lunch' | 'dinner') => void;
  selectedMeal: Meal | null;
  onViewRecipe: (meal: Meal) => void;
  onCloseModal: () => void;
  isImageLoading: boolean;
  favorites: Meal[];
  onToggleFavorite: (meal: Meal) => void;
}

const SkeletonCard: React.FC = () => (
  <div className="bg-white p-4 rounded-lg shadow-md animate-pulse border border-stone-200">
    <div className="h-6 bg-stone-200 rounded w-1/3 mb-4"></div>
    <div className="space-y-4">
      <div>
        <div className="h-4 bg-stone-200 rounded w-1/4 mb-2"></div>
        <div className="h-4 bg-stone-200 rounded w-3/4"></div>
        <div className="h-4 bg-stone-200 rounded w-1/2 mt-1"></div>
      </div>
      <div>
        <div className="h-4 bg-stone-200 rounded w-1/4 mb-2"></div>
        <div className="h-4 bg-stone-200 rounded w-3/4"></div>
        <div className="h-4 bg-stone-200 rounded w-1/2 mt-1"></div>
      </div>
      <div>
        <div className="h-4 bg-stone-200 rounded w-1/4 mb-2"></div>
        <div className="h-4 bg-stone-200 rounded w-3/4"></div>
        <div className="h-4 bg-stone-200 rounded w-1/2 mt-1"></div>
      </div>
    </div>
  </div>
);

const MealCard: React.FC<{
  day: string;
  mealType: 'breakfast' | 'lunch' | 'dinner';
  meal: Meal; 
  onViewRecipe: (meal: Meal) => void;
  isFavorited: boolean;
  onToggleFavorite: (meal: Meal) => void;
  onReplace: (day: string, mealType: 'breakfast' | 'lunch' | 'dinner') => void;
  isReplacing: boolean;
}> = ({ day, mealType, meal, onViewRecipe, isFavorited, onToggleFavorite, onReplace, isReplacing }) => (
    <div className="text-left w-full p-3 rounded-lg hover:bg-stone-100 transition-colors duration-200 relative group">
      {isReplacing && (
        <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-lg z-20">
          <SpinnerIcon className="animate-spin h-8 w-8 text-orange-800" />
        </div>
      )}
      <div className="absolute top-3 right-3 flex gap-1 z-10">
         <button
          onClick={() => onReplace(day, mealType)}
          className="p-1 rounded-full text-stone-400 hover:text-green-700 hover:bg-green-100 transition-colors duration-200"
          aria-label={`Replace ${meal.name}`}
        >
          <RefreshIcon className="w-6 h-6" />
        </button>
        <button
          onClick={() => onToggleFavorite(meal)}
          className="p-1 rounded-full text-stone-400 hover:text-amber-500 hover:bg-amber-100 transition-colors duration-200"
          aria-label={isFavorited ? `Remove ${meal.name} from favorites` : `Add ${meal.name} to favorites`}
        >
          <StarIcon solid={isFavorited} className={`w-6 h-6 ${isFavorited ? 'text-amber-400' : ''}`} />
        </button>
      </div>
      <div 
        onClick={() => onViewRecipe(meal)}
        className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-400 rounded-lg -m-3 p-3"
        aria-label={`View recipe for ${meal.name}`}
      >
        <h4 className="font-semibold text-green-800">{mealType.charAt(0).toUpperCase() + mealType.slice(1)}</h4>
        <p className="font-bold text-stone-800 pr-16">{meal.name}</p>
        <p className="text-sm text-stone-600 pr-16">{meal.description}</p>
      </div>
    </div>
);

const MealPlanDisplay: React.FC<MealPlanDisplayProps> = ({ 
  mealPlan, isLoading, isReplacing, onReplaceMeal, 
  selectedMeal, onViewRecipe, onCloseModal, isImageLoading,
  favorites, onToggleFavorite
}) => {
  if (isLoading) {
    return (
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DAYS_OF_WEEK.slice(0, 3).map(day => <SkeletonCard key={day} />)}
      </div>
    );
  }

  if (!mealPlan) {
    return (
      <div className="mt-12 text-center text-stone-500 bg-stone-100 p-8 rounded-lg">
        <p className="text-xl">Your personalized meal plan will appear here.</p>
        <p>Fill out your preferences above and click "Generate" to start!</p>
      </div>
    );
  }

  const handleExport = () => {
    if (mealPlan) {
      exportMealPlanToPdf(mealPlan);
    }
  };
  
  const sortedPlan = [...mealPlan].sort((a, b) => DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day));

  return (
    <>
      <div className="mt-10">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h2 className="text-3xl font-bold text-stone-800 text-center md:text-left">Your 7-Day Meal Plan</h2>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white font-semibold rounded-lg hover:bg-green-800 focus:outline-none focus:ring-4 focus:ring-green-300 transition-all duration-300"
            aria-label="Export meal plan to PDF"
          >
            <DownloadIcon className="w-5 h-5" />
            <span>Export PDF</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedPlan.map((plan) => (
            <div key={plan.day} className="bg-white p-5 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-stone-200 flex flex-col group hover:-translate-y-1">
              <h3 className="text-2xl font-bold text-stone-900 mb-2 border-b pb-2">{plan.day}</h3>
              <div className="space-y-1 flex-grow flex flex-col justify-around">
                <MealCard
                  day={plan.day}
                  mealType="breakfast"
                  meal={plan.breakfast} 
                  onViewRecipe={onViewRecipe}
                  isFavorited={favorites.some(fav => fav.name === plan.breakfast.name)}
                  onToggleFavorite={onToggleFavorite}
                  onReplace={onReplaceMeal}
                  isReplacing={isReplacing?.day === plan.day && isReplacing?.mealType === 'breakfast'}
                />
                <MealCard
                  day={plan.day}
                  mealType="lunch"
                  meal={plan.lunch} 
                  onViewRecipe={onViewRecipe}
                  isFavorited={favorites.some(fav => fav.name === plan.lunch.name)}
                  onToggleFavorite={onToggleFavorite}
                  onReplace={onReplaceMeal}
                  isReplacing={isReplacing?.day === plan.day && isReplacing?.mealType === 'lunch'}
                />
                <MealCard
                  day={plan.day}
                  mealType="dinner"
                  meal={plan.dinner} 
                  onViewRecipe={onViewRecipe}
                  isFavorited={favorites.some(fav => fav.name === plan.dinner.name)}
                  onToggleFavorite={onToggleFavorite}
                  onReplace={onReplaceMeal}
                  isReplacing={isReplacing?.day === plan.day && isReplacing?.mealType === 'dinner'}
                />
              </div>
            </div>
          ))}
        </div>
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

export default MealPlanDisplay;