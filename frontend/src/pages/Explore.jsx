
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import HostelCard from '../components/HostelCard.jsx';
import { useHostels } from '../context/HostelContext.jsx';

export default function Explore() {
  const [params] = useSearchParams();
  const { hostels } = useHostels();

  const [q, setQ] = useState(params.get('q') || '');
  const [type, setType] = useState('All');

  const results = useMemo(() => {
    return hostels.filter((hostel) => {
      const matchesSearch = (
        `${hostel.name} ${hostel.area}`
      ).toLowerCase().includes(q.toLowerCase());

      const matchesType =
        type === 'All' || hostel.type === type;

      const hasVacancy = (hostel.rooms || []).some(
        (room) => Number(room[2]) > 0
      );

      return matchesSearch && matchesType && hasVacancy;
    });
  }, [hostels, q, type]);

  return (
    <section className="section">
      <label className="eyebrow">HOSTEL DIRECTORY</label>

      <h1>Explore hostels</h1>

      <p className="muted">
        Discover hostels, compare sharing options and find a place
        that suits your budget.
      </p>

      <div className="filters">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search city, area or hostel"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="All">All hostels</option>
          <option value="Boys">Boys</option>
          <option value="Girls">Girls</option>
          <option value="Co-living">Co-living</option>
        </select>
      </div>

      <p className="muted">
        {results.length} hostels available
      </p>

      <div className="grid">
        {results.map((hostel) => (
          <HostelCard
            key={hostel.id}
            hostel={hostel}
          />
        ))}
      </div>

      {results.length === 0 && (
        <p>
          No available hostels match your search.
        </p>
      )}
    </section>
  );
}
