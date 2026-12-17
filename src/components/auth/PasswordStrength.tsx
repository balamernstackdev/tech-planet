import { useMemo } from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthProps {
  password?: string;
}

export function PasswordStrength({ password = '' }: PasswordStrengthProps) {
  const requirements = useMemo(() => [
    { id: 'length', text: 'At least 8 characters', met: password.length >= 8 },
    { id: 'uppercase', text: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { id: 'lowercase', text: 'Lowercase letter', met: /[a-z]/.test(password) },
    { id: 'number', text: 'Number', met: /[0-9]/.test(password) },
    { id: 'special', text: 'Special character', met: /[^A-Za-z0-9]/.test(password) },
  ], [password]);

  const strength = requirements.filter(r => r.met).length;
  
  const getStrengthData = () => {
    if (password.length === 0) return { label: 'None', color: 'bg-secondary', score: 0 };
    if (strength <= 2) return { label: 'Weak', color: 'bg-danger', score: 1 };
    if (strength <= 4) return { label: 'Fair', color: 'bg-warning', score: 2 };
    return { label: 'Strong', color: 'bg-success', score: 3 };
  };

  const data = getStrengthData();

  return (
    <div className="mt-3">
      <div className="flex justify-between items-center mb-1 text-xs">
        <span className="text-muted-foreground">Password strength:</span>
        <span className={`font-medium ${
          data.score === 1 ? 'text-danger' : 
          data.score === 2 ? 'text-warning' : 
          data.score === 3 ? 'text-success' : 'text-muted'
        }`}>
          {password.length > 0 ? data.label : ''}
        </span>
      </div>
      
      <div className="flex gap-1 h-1.5 w-full bg-secondary rounded-full overflow-hidden mb-3">
        {[1, 2, 3].map(level => (
          <div 
            key={level} 
            className={`flex-1 transition-colors duration-300 ${
              data.score >= level ? data.color : 'bg-transparent'
            }`}
          />
        ))}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-4">
        {requirements.map(req => (
          <div key={req.id} className="flex items-center gap-1.5 text-xs">
            {req.met ? (
              <Check className="h-3 w-3 text-success" />
            ) : (
              <X className="h-3 w-3 text-muted-foreground" />
            )}
            <span className={req.met ? 'text-foreground' : 'text-muted-foreground'}>
              {req.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
