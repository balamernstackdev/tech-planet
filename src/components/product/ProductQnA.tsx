import { useState } from 'react';
import { MessageSquare, ThumbsUp } from 'lucide-react';
import { Button } from '../ui/Button';

export interface Question {
  id: string;
  user: string;
  text: string;
  date: string;
  answers: Answer[];
}

export interface Answer {
  id: string;
  user: string;
  text: string;
  date: string;
  upvotes: number;
}

interface ProductQnAProps {
  questions: Question[];
  onAskQuestion?: (text: string) => void;
}

export function ProductQnA({ questions, onAskQuestion }: ProductQnAProps) {
  const [newQuestion, setNewQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newQuestion.trim() && onAskQuestion) {
      onAskQuestion(newQuestion);
      setNewQuestion('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold">Questions & Answers</h2>
        <form onSubmit={handleSubmit} className="w-full sm:w-auto flex gap-2">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Have a question?"
            className="flex-1 sm:w-64 px-4 py-2 rounded-md border border-border bg-background focus:outline-none focus:border-accent"
          />
          <Button type="submit" variant="primary">Ask</Button>
        </form>
      </div>

      <div className="space-y-6">
        {questions && questions.length > 0 ? (
          questions.map(q => (
            <div key={q.id} className="border-b border-border pb-6 last:border-0 last:pb-0">
              <div className="flex gap-3 items-start">
                <span className="font-bold text-lg text-foreground">Q:</span>
                <div>
                  <p className="font-semibold text-foreground text-sm">{q.text}</p>
                  <p className="text-xs text-muted-foreground mt-1">{q.user} • {q.date}</p>
                </div>
              </div>
              
              {q.answers.length > 0 && (
                <div className="mt-4 ml-6 space-y-4">
                  {q.answers.map(a => (
                    <div key={a.id} className="flex gap-3 items-start">
                      <span className="font-bold text-lg text-muted">A:</span>
                      <div>
                        <p className="text-sm text-foreground">{a.text}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-muted-foreground">{a.user} • {a.date}</span>
                          <button className="flex items-center gap-1 text-xs text-muted hover:text-foreground">
                            <ThumbsUp className="h-3 w-3" /> {a.upvotes} Helpful
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-muted bg-secondary/20 rounded-lg">
            <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No questions yet. Be the first to ask!</p>
          </div>
        )}
      </div>
    </div>
  );
}
