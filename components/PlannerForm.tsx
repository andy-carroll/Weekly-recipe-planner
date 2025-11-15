import React from 'react';
import type { PlannerPrefs } from '../types';
import { TimeIcon, DietIcon, BudgetIcon, UsersIcon, SpinnerIcon } from './Icons';
import { DIETARY_SUGGESTIONS } from '../constants';

interface PlannerFormProps {
  prefs: PlannerPrefs;
  setPrefs: React.Dispatch<React.SetStateAction<PlannerPrefs>>;
  onGeneratePlan: () => void;
  isLoading: boolean;
}

const PlannerForm: React.FC<PlannerFormProps> = ({ prefs, setPrefs, onGeneratePlan, isLoading }) => {
  const { time, diet, budget, people } = prefs;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGeneratePlan();
  };

  const handleSuggestionClick = (suggestion: string) => {
    const currentNeeds = diet.split(', ').filter(s => s.trim() !== '');
    const suggestionIndex = currentNeeds.indexOf(suggestion);

    if (suggestionIndex > -1) {
      currentNeeds.splice(suggestionIndex, 1);
    } else {
      currentNeeds.push(suggestion);
    }
    setPrefs({ ...prefs, diet: currentNeeds.join(', ') });
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-stone-200">
      <h2 className="text-2xl font-bold text-stone-800 mb-6 text-center">Your Weekly Preferences</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Time Commitment */}
          <div className="flex flex-col">
            <label htmlFor="time" className="flex items-center text-lg font-semibold mb-2 text-stone-700">
              <TimeIcon className="w-6 h-6 mr-2 text-green-700" />
              Time per Meal
            </label>
            <select
              id="time"
              value={time}
              onChange={(e) => setPrefs({ ...prefs, time: e.target.value })}
              className="w-full p-3 bg-stone-100 border border-stone-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              disabled={isLoading}
            >
              <option value="15">Under 15 mins</option>
              <option value="30">Under 30 mins</option>
              <option value="60">Under 1 hour</option>
            </select>
          </div>

          {/* Dietary Needs */}
          <div className="flex flex-col">
            <label htmlFor="diet" className="flex items-center text-lg font-semibold mb-2 text-stone-700">
              <DietIcon className="w-6 h-6 mr-2 text-green-700" />
              Dietary Needs
            </label>
            <input
              type="text"
              id="diet"
              value={diet}
              onChange={(e) => setPrefs({ ...prefs, diet: e.target.value })}
              placeholder="e.g., Vegetarian, Gluten-free"
              className="w-full p-3 bg-stone-100 border border-stone-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              disabled={isLoading}
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {DIETARY_SUGGESTIONS.map(suggestion => {
                const isActive = diet.split(', ').includes(suggestion);
                return (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors duration-200 ${
                      isActive 
                        ? 'bg-green-700 text-white' 
                        : 'bg-stone-100 text-stone-700 hover:bg-green-100 hover:text-green-800'
                    }`}
                  >
                    {suggestion}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Weekly Budget */}
          <div className="flex flex-col">
            <label htmlFor="budget" className="flex items-center text-lg font-semibold mb-2 text-stone-700">
              <BudgetIcon className="w-6 h-6 mr-2 text-amber-500" />
              Weekly Budget (£)
            </label>
            <input
              type="number"
              id="budget"
              value={budget}
              onChange={(e) => setPrefs({ ...prefs, budget: Number(e.target.value) })}
              className="w-full p-3 bg-stone-100 border border-stone-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
              disabled={isLoading}
            />
          </div>

          {/* Number of People */}
          <div className="flex flex-col">
            <label htmlFor="people" className="flex items-center text-lg font-semibold mb-2 text-stone-700">
              <UsersIcon className="w-6 h-6 mr-2 text-green-700" />
              Serves
            </label>
            <select
              id="people"
              value={people}
              onChange={(e) => setPrefs({ ...prefs, people: Number(e.target.value) })}
              className="w-full p-3 bg-stone-100 border border-stone-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
              disabled={isLoading}
            >
              {[...Array(8)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i + 1 > 1 ? 'people' : 'person'}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="mt-8">
          <button
            type="submit"
            className="w-full flex items-center justify-center p-4 bg-orange-800 text-white font-bold rounded-lg hover:bg-orange-900 focus:outline-none focus:ring-4 focus:ring-orange-300 transition-all duration-300 disabled:bg-stone-400 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                Generating Your Plan...
              </>
            ) : (
              'Generate Meal Plan'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PlannerForm;