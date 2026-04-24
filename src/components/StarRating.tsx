import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { saveAppRating } from '../lib/store';
import { cn } from '../lib/utils';

interface StarRatingProps {
  appId: string;
  initialRating?: number;
  initialCount?: number;
}

export function StarRating({ appId, initialRating = 0, initialCount = 0 }: StarRatingProps) {
  const [rating, setRating] = useState(initialRating);
  const [count, setCount] = useState(initialCount);
  const [hoverRating, setHoverRating] = useState(0);
  const [isRating, setIsRating] = useState(false);

  const handleRate = async (newRating: number) => {
    if (isRating) return;
    setIsRating(true);
    try {
      await saveAppRating(appId, newRating);
      // Update local state for immediate feedback
      const newCount = count + 1;
      const newAverage = ((rating * count) + newRating) / newCount;
      setRating(newAverage);
      setCount(newCount);
    } catch (error) {
      console.error('Error saving rating:', error);
    } finally {
      setIsRating(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={isRating}
            className="focus:outline-none transition-transform hover:scale-110 disabled:opacity-50"
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => handleRate(star)}
          >
            <Star
              size={18}
              className={cn(
                "transition-colors",
                (hoverRating || Math.round(rating)) >= star
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300 dark:text-gray-700"
              )}
            />
          </button>
        ))}
        <span className="ml-2 text-sm font-medium text-gray-600 dark:text-gray-400">
          {rating.toFixed(1)}
        </span>
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-500">
        ({count} {count === 1 ? 'rating' : 'ratings'})
      </span>
    </div>
  );
}
