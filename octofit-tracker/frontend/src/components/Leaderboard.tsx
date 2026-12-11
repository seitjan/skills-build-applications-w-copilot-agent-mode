import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Unable to load leaderboard'));
  }, []);
  if (error) return <div role="alert">Unable to load leaderboard: {error}</div>;
  if (leaderboard === null) return <section><h2>Leaderboard</h2><p role="status">Loading leaderboard...</p></section>;
  if (leaderboard.length === 0) {
    return <section><CapabilityCard title="Leaderboard" description="Compare team point totals." /><p>No leaderboard rankings found.</p></section>;
  }
  return (
    <section>
      <h2>Leaderboard</h2>
      <ol>{leaderboard.map((entry) => <li key={entry.rank}>{entry.teamName} - {entry.totalPoints} points</li>)}</ol>
    </section>
  );
}
