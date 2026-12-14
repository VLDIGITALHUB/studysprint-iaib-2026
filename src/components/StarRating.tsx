import { Star } from 'lucide-react';
import { useState } from 'react';

interface StarRatingProps {
  value: number;
  onChange?: (rating: 1 | 2 | 3 | 4 | 5) => void;
  size?: 'sm' | 'md' | 'lg';
  readOnly?: boolean;
  showLabel?: boolean;
}

const CONFIDENCE_LABELS: Record<number, string> = {
  1: 'Needs full review',
  2: 'Still shaky',
  3: 'Getting comfortable',
  4: 'Solid grasp',
  5: 'Exam ready',
};

export function StarRating({
  value,
  onChange,
  size = 'md',
  readOnly = false,
  showLabel = false,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const activeValue = hoverValue ?? value;

  const iconSizeClass =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  const buttonPaddingClass =
    size === 'sm' ? 'p-0.5' : size === 'lg' ? 'p-1.5' : 'p-1';

  if (readOnly) {
    return (
      <div
        className="inline-flex items-center gap-1"
        aria-label={`Confidence rating ${value} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= value;
          return (
            <Star
              key={star}
              className={`${iconSizeClass} transition-colors ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-transparent text-slate-700'
              }`}
              aria-hidden="true"
            />
          );
        })}
        {showLabel && (
          <span className="ml-1.5 text-xs font-mono tabular-nums text-slate-400">
            {value}/5
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] px-2 py-1"
        role="radiogroup"
        aria-label="Confidence rating"
        onMouseLeave={() => setHoverValue(null)}
      >
        {([1, 2, 3, 4, 5] as const).map((star) => {
          const filled = star <= activeValue;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star > 1 ? 's' : ''} - ${CONFIDENCE_LABELS[star]}`}
              onMouseEnter={() => setHoverValue(star)}
              onClick={() => onChange?.(star)}
              className={`${buttonPaddingClass} rounded-md transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center`}
            >
              <Star
                className={`${iconSizeClass} transition-colors duration-150 ${
                  filled
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-transparent text-slate-600 hover:text-slate-400'
                }`}
              />
            </button>
          );
        })}
      </div>
      {showLabel && (
        <span className="text-sm text-slate-300 font-medium tabular-nums">
          {activeValue} / 5 <span className="text-slate-600 mx-1">·</span>{' '}
          <span className="text-slate-400 font-normal">
            {CONFIDENCE_LABELS[activeValue] ?? ''}
          </span>
        </span>
      )}
    </div>
  );
}
