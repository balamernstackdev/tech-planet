interface CheckboxFilterProps {
  options: string[];
  selectedValues: string[];
  onChange: (value: string) => void;
}

export function CheckboxFilter({ options, selectedValues, onChange }: CheckboxFilterProps) {
  return (
    <div className="flex flex-col space-y-2">
      {options.map((option) => {
        const isChecked = selectedValues.some(
          (val) => val.toLowerCase() === option.toLowerCase()
        );
        return (
          <label key={option} className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={isChecked}
                onChange={() => onChange(option)}
              />
              <div className="h-4 w-4 rounded border border-muted bg-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 group-hover:border-accent/70" />
              {isChecked && (
                <svg className="absolute h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className={`text-sm ${isChecked ? 'text-foreground font-medium' : 'text-muted-foreground'} group-hover:text-foreground transition-colors`}>
              {option}
            </span>
          </label>
        );
      })}
    </div>
  );
}
