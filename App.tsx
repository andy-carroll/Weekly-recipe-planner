import React, { useState, useEffect } from 'react';
import type { DailyPlan, PlannerPrefs, Meal } from './types';
import PlannerForm from './components/PlannerForm';
import MealPlanDisplay from './components/MealPlanDisplay';
import FavoritesDisplay from './components/FavoritesDisplay';
import { LogoIcon, StarIcon } from './components/Icons';
import { generateMealPlan, generateSingleMeal, generateRecipeImage } from './services/geminiService';

type View = 'planner' | 'favorites';

const App: React.FC = () => {
  const [mealPlan, setMealPlan] = useState<DailyPlan[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isReplacing, setIsReplacing] = useState<{ day: string; mealType: string } | null>(null);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(false);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<PlannerPrefs>({
    time: '30',
    diet: '',
    budget: 100,
    people: 4,
  });
  const [view, setView] = useState<View>('planner');
  const [favorites, setFavorites] = useState<Meal[]>([]);

  useEffect(() => {
    try {
      const storedFavorites = JSON.parse(localStorage.getItem('favoriteRecipesFull') || '[]');
      setFavorites(storedFavorites);
    } catch (e) {
      console.error("Failed to parse favorites from localStorage", e);
      setFavorites([]);
    }
  }, []);

  const handleToggleFavorite = (meal: Meal) => {
    const isFavorited = favorites.some(fav => fav.name === meal.name);
    const newFavorites = isFavorited
      ? favorites.filter(fav => fav.name !== meal.name)
      : [...favorites, meal];
    
    setFavorites(newFavorites);
    localStorage.setItem('favoriteRecipesFull', JSON.stringify(newFavorites));
  };

  const handleGeneratePlan = async () => {
    setIsLoading(true);
    setError(null);
    setMealPlan(null);
    try {
      const plan = await generateMealPlan(prefs);
      setMealPlan(plan);
    } catch (err) {
      setError('Sorry, we couldn\'t generate a meal plan. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReplaceMeal = async (day: string, mealType: 'breakfast' | 'lunch' | 'dinner') => {
    if (!mealPlan) return;

    setIsReplacing({ day, mealType });
    setError(null);

    try {
      const existingMealNames = mealPlan.flatMap(p => [p.breakfast.name, p.lunch.name, p.dinner.name]);
      const newMeal = await generateSingleMeal(prefs, existingMealNames, mealType);
      
      const newPlan = mealPlan.map(d => {
        if (d.day === day) {
          return { ...d, [mealType]: newMeal };
        }
        return d;
      });
      setMealPlan(newPlan);

    } catch (err) {
      setError('Sorry, we couldn\'t replace the meal. Please try again.');
      console.error(err);
    } finally {
      setIsReplacing(null);
    }
  };

  const handleViewRecipe = async (meal: Meal) => {
    setSelectedMeal(meal);
    if (meal.imageUrl) return;

    setIsImageLoading(true);
    try {
      const imageUrl = await generateRecipeImage(meal.name, meal.description);
      const updatedMealWithImage = { ...meal, imageUrl };
      
      // Update the meal in the main plan state to cache the image
      if (mealPlan) {
        const newPlan = mealPlan.map(day => ({
          ...day,
          breakfast: day.breakfast.name === meal.name ? updatedMealWithImage : day.breakfast,
          lunch: day.lunch.name === meal.name ? updatedMealWithImage : day.lunch,
          dinner: day.dinner.name === meal.name ? updatedMealWithImage : day.dinner,
        }));
        setMealPlan(newPlan);
      }
      
      // Update the favorites list if the meal is favorited
      const newFavorites = favorites.map(fav => fav.name === meal.name ? updatedMealWithImage : fav);
      if (JSON.stringify(newFavorites) !== JSON.stringify(favorites)) {
        setFavorites(newFavorites);
        localStorage.setItem('favoriteRecipesFull', JSON.stringify(newFavorites));
      }

      // Update the selected meal to show the image in the modal
      setSelectedMeal(updatedMealWithImage);

    } catch (err) {
      console.error("Failed to generate image:", err);
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedMeal(null);
  };

  return (
    <div className="min-h-screen container mx-auto p-4 md:p-8 flex flex-col items-center">
      <header className="w-full max-w-5xl text-center mb-8 relative">
        <div className="flex items-center justify-center gap-4 mb-2">
          <LogoIcon className="w-12 h-12 text-orange-800" />
          <h1 className="text-4xl md:text-5xl font-bold text-stone-900 tracking-tight">
            Weekly Recipe Planner
          </h1>
        </div>
        <p className="text-lg text-stone-600">
          Plan simple meals for the week based on your time, diet, and budget.
        </p>
        <div className="absolute top-0 right-0 flex items-center h-full">
            <button
                onClick={() => setView(view === 'planner' ? 'favorites' : 'planner')}
                className="flex items-center gap-2 px-4 py-2 bg-white text-stone-700 font-semibold rounded-lg shadow-md hover:bg-stone-100 focus:outline-none focus:ring-4 focus:ring-amber-300 transition-all duration-300 border border-stone-200"
                aria-label={view === 'planner' ? "View Favorites" : "View Planner"}
            >
                <StarIcon solid={view === 'favorites'} className={`w-6 h-6 ${view === 'favorites' ? 'text-amber-400' : 'text-stone-500'}`} />
                <span>{view === 'planner' ? "My Favorites" : "Planner"}</span>
            </button>
        </div>
      </header>
      
      <main className="w-full max-w-5xl">
        {view === 'planner' ? (
          <>
            <PlannerForm 
              prefs={prefs}
              setPrefs={setPrefs}
              onGeneratePlan={handleGeneratePlan} 
              isLoading={isLoading} 
            />

            {error && (
              <div className="mt-8 p-4 bg-red-100 border border-red-200 text-red-700 rounded-lg text-center">
                {error}
              </div>
            )}
            
            <MealPlanDisplay 
              mealPlan={mealPlan} 
              isLoading={isLoading}
              isReplacing={isReplacing}
              onReplaceMeal={handleReplaceMeal}
              selectedMeal={selectedMeal}
              onViewRecipe={(meal) => handleViewRecipe(meal)}
              onCloseModal={handleCloseModal}
              isImageLoading={isImageLoading}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
            />
          </>
        ) : (
          <FavoritesDisplay 
            favorites={favorites}
            onViewRecipe={handleViewRecipe}
            onToggleFavorite={handleToggleFavorite}
            selectedMeal={selectedMeal}
            onCloseModal={handleCloseModal}
            isImageLoading={isImageLoading}
          />
        )}
      </main>
      
      <footer className="w-full max-w-5xl text-center mt-12 text-stone-500 text-sm">
        <p>Powered by Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;