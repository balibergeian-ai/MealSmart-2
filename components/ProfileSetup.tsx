import React, { useState } from 'react';
import { type UserProfile, type Gender, type ActivityLevel } from '../types';
import { Header } from './Header';
import { UserIcon } from './IconComponents';

interface ProfileSetupProps {
  onProfileSave: (profile: UserProfile) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const activityLevels: { value: ActivityLevel; label: string; description: string }[] = [
  { value: 'sedentary', label: 'Sedentary', description: 'Little or no exercise' },
  { value: 'light', label: 'Lightly Active', description: 'Exercise 1-3 days/week' },
  { value: 'moderate', label: 'Moderately Active', description: 'Exercise 3-5 days/week' },
  { value: 'very', label: 'Very Active', description: 'Exercise 6-7 days/week' },
];

const calculateTDEE = (data: Omit<UserProfile, 'dailyCalorieGoal'>): number => {
  let bmr: number;
  // Mifflin-St Jeor Equation
  if (data.gender === 'male') {
    bmr = 10 * data.weight + 6.25 * data.height - 5 * data.age + 5;
  } else {
    bmr = 10 * data.weight + 6.25 * data.height - 5 * data.age - 161;
  }

  const activityMultipliers: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    very: 1.725,
  };

  return bmr * activityMultipliers[data.activityLevel];
};


export const ProfileSetup: React.FC<ProfileSetupProps> = ({ onProfileSave, isDarkMode, toggleDarkMode }) => {
  const [formData, setFormData] = useState({
    age: '',
    gender: 'male' as Gender,
    height: '',
    weight: '',
    activityLevel: 'light' as ActivityLevel,
  });
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleRadioChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { age, height, weight } = formData;
    if (!age || !height || !weight) {
        setError('Please fill out all fields.');
        return;
    }
    const profileData = {
        age: parseInt(age, 10),
        gender: formData.gender,
        height: parseInt(height, 10),
        weight: parseInt(weight, 10),
        activityLevel: formData.activityLevel,
    };
    
    if (isNaN(profileData.age) || isNaN(profileData.height) || isNaN(profileData.weight) || profileData.age <= 0 || profileData.height <= 0 || profileData.weight <= 0) {
        setError('Please enter valid, positive numbers for age, height, and weight.');
        return;
    }
    setError(null);

    const dailyCalorieGoal = calculateTDEE(profileData);
    onProfileSave({ ...profileData, dailyCalorieGoal });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-300 font-sans">
      <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      <main className="container mx-auto p-4 md:p-8 max-w-lg">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden p-6 md:p-10 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-2">
            Create Your Profile
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
            Let's personalize your experience to better help you achieve your goals.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Age</label>
                <input type="number" name="age" id="age" value={formData.age} onChange={handleChange} placeholder="e.g., 25" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
                <div className="flex gap-2 h-10">
                    <button type="button" onClick={() => handleRadioChange('gender', 'male')} className={`flex-1 rounded-md text-sm font-semibold ${formData.gender === 'male' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700'}`}>Male</button>
                    <button type="button" onClick={() => handleRadioChange('gender', 'female')} className={`flex-1 rounded-md text-sm font-semibold ${formData.gender === 'female' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700'}`}>Female</button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="height" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Height (cm)</label>
                <input type="number" name="height" id="height" value={formData.height} onChange={handleChange} placeholder="e.g., 175" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label htmlFor="weight" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Weight (kg)</label>
                <input type="number" name="weight" id="weight" value={formData.weight} onChange={handleChange} placeholder="e.g., 70" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Activity Level</label>
                <div className="space-y-2">
                    {activityLevels.map(level => (
                        <label key={level.value} className={`flex items-center p-3 rounded-md cursor-pointer border-2 transition-colors ${formData.activityLevel === level.value ? 'bg-primary/10 border-primary' : 'bg-gray-100 dark:bg-gray-700/50 border-transparent'}`} >
                            <input type="radio" name="activityLevel" value={level.value} checked={formData.activityLevel === level.value} onChange={handleChange} className="hidden"/>
                            <div>
                                <p className="font-semibold text-gray-800 dark:text-gray-200">{level.label}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{level.description}</p>
                            </div>
                        </label>
                    ))}
                </div>
            </div>

            {error && <p className="text-sm text-red-500 text-center">{error}</p>}

            <div className="pt-4">
              <button type="submit" className="w-full bg-primary hover:bg-primary-600 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary-300 dark:focus:ring-primary-800 inline-flex items-center justify-center gap-2">
                <UserIcon className="w-6 h-6" />
                Save Profile & Get Started
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
