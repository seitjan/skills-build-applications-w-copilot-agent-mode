import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Unable to load activities'));
  }, []);
  if (error) return <div role="alert">Unable to load activities: {error}</div>;
  if (activities === null) return <section><h2>Activities</h2><p role="status">Loading activities...</p></section>;
  if (activities.length === 0) {
    return <section><CapabilityCard title="Activities" description="Track student activity minutes and points." /><p>No activities found.</p></section>;
  }
  return (
    <section>
      <h2>Activities</h2>
      <ul>
        {activities.map((activity, index) => (
          <li key={index}>{activity.type} - {activity.minutes} minutes - {activity.points} points</li>
        ))}
      </ul>
    </section>
  );
}
