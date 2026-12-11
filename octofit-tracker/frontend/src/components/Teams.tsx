import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Unable to load teams'));
  }, []);
  if (error) return <div role="alert">Unable to load teams: {error}</div>;
  if (teams === null) return <section><h2>Teams</h2><p role="status">Loading teams...</p></section>;
  if (teams.length === 0) {
    return <section><CapabilityCard title="Teams" description="Manage teams and members." /><p>No teams found.</p></section>;
  }
  return (
    <section>
      <h2>Teams</h2>
      <ul>{teams.map((team, index) => <li key={index}>{team.name}</li>)}</ul>
    </section>
  );
}
