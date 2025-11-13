
import React, { useState, useEffect } from 'react';
import { ChefHatIcon } from './IconComponents';

const loadingMessages = [
    "Analyzing your meal...",
    "Identifying ingredients...",
    "Calculating calories & macros...",
    "Consulting with our virtual nutritionist...",
    "Plating up your results...",
    "Almost there, just a moment...",
];


export const Loader: React.FC = () => {
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
      const interval = setInterval(() => {
        setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
      }, 2500);
      return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center p-10 md:p-20 min-h-[300px]">
            <div className="relative flex justify-center items-center">
                <div className="w-24 h-24 border-4 border-dashed rounded-full animate-spin border-primary"></div>
                <div className="absolute">
                    <ChefHatIcon />
                </div>
            </div>
            <p className="mt-6 text-lg font-semibold text-gray-700 dark:text-gray-300 transition-opacity duration-500">
                {loadingMessages[messageIndex]}
            </p>
        </div>
    );
};
