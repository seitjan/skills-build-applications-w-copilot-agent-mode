import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Unable to load workout suggestions'));
  }, []);
  if (error) return <div role="alert">Unable to load workout suggestions: {error}</div>;
  if (suggestions === null) return <section><h2>Workout suggestions</h2><p role="status">Loading workout suggestions...</p></section>;
  if (suggestions.length === 0) {
    return <section><CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." /><p>No workout suggestions found.</p></section>;
  }
  return (
    <section>
      <h2>Workout suggestions</h2>
      <ul>{suggestions.map((suggestion, index) => <li key={index}>{suggestion.title} - {suggestion.reason}</li>)}</ul>
    </section>
  );
}
