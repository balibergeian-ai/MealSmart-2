import React from 'react';
import { type AnalysisResultData } from '../types';
import { MacroChart } from './MacroChart';
import { RefreshCwIcon } from './IconComponents';

interface AnalysisResultProps {
  result: AnalysisResultData;
  image?: File;
  onReset: () => void;
}

const StatCard: React.FC<{ label: string; value: string; color: string; unit: string }> = ({ label, value, color, unit }) => (
  <div className="flex-1 bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg text-center">
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
    <p className="text-sm text-gray-600 dark:text-gray-400">{label} ({unit})</p>
  </div>
);

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ result, image, onReset }) => {
  const imageUrl = image ? URL.createObjectURL(image) : null;
  const { totalMacros, foodItems } = result;

  return (
    <div className="p-4 md:p-8 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Image and Totals */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{imageUrl ? 'Analysis Complete' : 'Product Information'}</h2>
          {imageUrl && <img src={imageUrl} alt="Analyzed meal" className="rounded-xl shadow-lg w-full h-auto object-cover" />}
          
          <div className="bg-primary/10 dark:bg-primary/20 p-6 rounded-xl text-center">
             <p className="text-lg text-gray-700 dark:text-gray-200">{imageUrl ? 'Total Estimated Calories' : 'Calories per Serving'}</p>
             <p className="text-5xl font-extrabold text-primary my-2">{Math.round(totalMacros.calories)}</p>
             <p className="text-md text-gray-600 dark:text-gray-400">kcal</p>
          </div>

          <div className="flex gap-2 md:gap-4">
            <StatCard label="Protein" value={totalMacros.protein.toFixed(1)} unit="g" color="text-sky-500" />
            <StatCard label="Carbs" value={totalMacros.carbs.toFixed(1)} unit="g" color="text-orange-500" />
            <StatCard label="Fat" value={totalMacros.fat.toFixed(1)} unit="g" color="text-red-500" />
          </div>
        </div>
        
        {/* Right Column: Chart and Item list */}
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Macro Breakdown</h2>
            <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-xl flex justify-center items-center h-64 md:h-80">
                <MacroChart data={totalMacros} />
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{imageUrl ? 'Detected Food Items' : 'Product Details'}</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {foodItems.map((item, index) => (
                <div key={index} className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
                <div className="flex justify-between items-center font-bold">
                    <p className="capitalize text-gray-800 dark:text-gray-100">{item.name}</p>
                    <p className="text-primary">{Math.round(item.calories)} kcal</p>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{item.grams}g serving</p>
                <div className="grid grid-cols-3 text-xs text-center text-gray-600 dark:text-gray-300">
                    <div><span className="font-semibold text-sky-500">{item.protein.toFixed(1)}g</span> Protein</div>
                    <div><span className="font-semibold text-orange-500">{item.carbs.toFixed(1)}g</span> Carbs</div>
                    <div><span className="font-semibold text-red-500">{item.fat.toFixed(1)}g</span> Fat</div>
                </div>
                </div>
            ))}
            </div>
        </div>
      </div>

      <div className="mt-10 text-center">
        <button
          onClick={onReset}
          className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-400 dark:focus:ring-gray-600 inline-flex items-center gap-2"
        >
          <RefreshCwIcon />
          Analyze Another Item
        </button>
      </div>
    </div>
  );
};
