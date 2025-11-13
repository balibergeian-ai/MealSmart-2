import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { AnalysisResult } from './components/AnalysisResult';
import { Loader } from './components/Loader';
import { BarcodeScanner } from './components/BarcodeScanner';
import { ProfileSetup } from './components/ProfileSetup';
import { analyzeMealImage } from './services/geminiService';
import { fetchFoodDataByBarcode } from './services/openFoodFactsService';
import { type AnalysisResultData, type UserProfile } from './types';
import { CameraIcon, AlertTriangleIcon, BarcodeIcon, UserIcon, LogOutIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResultData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
             (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('userProfile');
      if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile));
      }
    } catch (e) {
      console.error("Failed to parse user profile from localStorage", e);
      localStorage.removeItem('userProfile');
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prevMode => {
      const newMode = !prevMode;
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', newMode ? 'dark' : 'light');
        if (newMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
      return newMode;
    });
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);
  
  const handleProfileSave = (profile: UserProfile) => {
    localStorage.setItem('userProfile', JSON.stringify(profile));
    setUserProfile(profile);
  };

  const handleProfileReset = () => {
    localStorage.removeItem('userProfile');
    setUserProfile(null);
    handleReset(); // Also clear any analysis results
  };


  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalysis = useCallback(async () => {
    if (!imageFile) return;

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const base64Image = await fileToBase64(imageFile);
      const result = await analyzeMealImage(base64Image, imageFile.type);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile]);

  const handleBarcodeScan = async (barcode: string) => {
    setIsScanning(false);
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setImageFile(null);

    try {
      const result = await fetchFoodDataByBarcode(barcode);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred while fetching barcode data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScannerError = (error: Error) => {
    setIsScanning(false);
    setError(error.message);
  };

  const handleReset = () => {
    setImageFile(null);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
    setIsScanning(false);
  };

  if (!userProfile) {
    return <ProfileSetup onProfileSave={handleProfileSave} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-300 font-sans">
      <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      <main className="container mx-auto p-4 md:p-8 max-w-4xl">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-colors duration-300">
          {!analysisResult && (
            <div className="p-6 md:p-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Log Your Meal
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    What did you eat today?
                  </p>
                </div>
                <div className="bg-primary/10 dark:bg-primary/20 p-4 rounded-xl text-center flex-shrink-0">
                  <p className="text-sm text-gray-700 dark:text-gray-200 font-semibold">Daily Goal</p>
                  <p className="text-2xl font-bold text-primary">{Math.round(userProfile.dailyCalorieGoal)}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">kcal</p>
                </div>
              </div>
              
              <FileUpload onFileSelect={setImageFile} onClear={handleReset} />

              {imageFile && !isLoading && (
                <div className="mt-8 text-center">
                  <button
                    onClick={handleAnalysis}
                    className="bg-primary hover:bg-primary-600 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-primary-300 dark:focus:ring-primary-800 inline-flex items-center gap-2"
                  >
                    <CameraIcon />
                    Analyze Meal
                  </button>
                </div>
              )}

              <div className="my-6 flex items-center justify-center">
                <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                <span className="flex-shrink mx-4 text-gray-500 dark:text-gray-400 font-semibold">OR</span>
                <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
              </div>

              <div className="text-center">
                  <button
                    onClick={() => setIsScanning(true)}
                    className="w-full max-w-xs mx-auto bg-gray-700 hover:bg-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-800 inline-flex items-center justify-center gap-2"
                  >
                    <BarcodeIcon />
                    Scan a Barcode
                  </button>
              </div>
            </div>
          )}

          {isLoading && <Loader />}

          {error && (
            <div className="p-6 md:p-10 text-center">
              <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative" role="alert">
                <strong className="font-bold flex items-center justify-center gap-2"><AlertTriangleIcon/>Oops! </strong>
                <span className="block sm:inline">{error}</span>
              </div>
              <button
                onClick={handleReset}
                className="mt-6 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-full transition"
              >
                Try Again
              </button>
            </div>
          )}

          {analysisResult && (
            <AnalysisResult result={analysisResult} image={imageFile || undefined} onReset={handleReset} />
          )}

        </div>
        <div className="text-center mt-6">
            <button
              onClick={handleProfileReset}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-semibold inline-flex items-center gap-1"
            >
              <LogOutIcon /> Reset Profile
            </button>
          </div>
      </main>

      {isScanning && (
        <BarcodeScanner 
            onScanSuccess={handleBarcodeScan} 
            onClose={() => setIsScanning(false)}
            onError={handleScannerError}
        />
      )}
    </div>
  );
};

export default App;