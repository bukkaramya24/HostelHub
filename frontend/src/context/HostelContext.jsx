
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import { hostels as sampleHostels } from '../data/hostels.js';

const HostelContext = createContext(null);

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

async function readResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || 'Unable to complete hostel request.'
    );
  }

  return data;
}

export function HostelProvider({ children }) {
  const [ownerHostels, setOwnerHostels] = useState([]);
  const [loadingHostels, setLoadingHostels] = useState(true);

  // Load hostel listings from PostgreSQL
  const fetchHostels = async () => {
    try {
      setLoadingHostels(true);

      const response = await fetch(`${API_BASE}/api/hostels/`);
      const data = await readResponse(response);

      setOwnerHostels(data);
    } catch (error) {
      console.error('Hostel loading error:', error);
    } finally {
      setLoadingHostels(false);
    }
  };

  useEffect(() => {
    fetchHostels();
  }, []);

  // Combine sample hostels and database hostels
  const allHostels = [
    ...sampleHostels,
    ...ownerHostels
  ];

  // ADD HOSTEL
  const addHostel = async (hostelData, ownerId) => {
    const token = localStorage.getItem('hostelhub_token');

    if (!token) {
      throw new Error('Please log in again.');
    }

    const response = await fetch(`${API_BASE}/api/hostels/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(hostelData)
    });

    const newHostel = await readResponse(response);

    setOwnerHostels((previous) => [
      ...previous,
      newHostel
    ]);

    return newHostel;
  };

  // UPDATE HOSTEL
  const updateHostel = async (id, updatedData, ownerId) => {
    const token = localStorage.getItem('hostelhub_token');

    if (!token) {
      throw new Error('Please log in again.');
    }

    const response = await fetch(
      `${API_BASE}/api/hostels/${id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      }
    );

    const updatedHostel = await readResponse(response);

    setOwnerHostels((previous) =>
      previous.map((hostel) =>
        String(hostel.id) === String(id)
          ? updatedHostel
          : hostel
      )
    );

    return true;
  };

  // DELETE HOSTEL
  const deleteHostel = async (id, ownerId) => {
    const token = localStorage.getItem('hostelhub_token');

    if (!token) {
      throw new Error('Please log in again.');
    }

    const response = await fetch(
      `${API_BASE}/api/hostels/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    await readResponse(response);

    setOwnerHostels((previous) =>
      previous.filter(
        (hostel) => String(hostel.id) !== String(id)
      )
    );

    return true;
  };

  // GET HOSTELS BELONGING TO ONE OWNER
  const getOwnerHostels = (ownerId) =>
    ownerHostels.filter(
      (hostel) => String(hostel.ownerId) === String(ownerId)
    );

  return (
    <HostelContext.Provider
      value={{
        hostels: allHostels,
        ownerHostels,
        loadingHostels,
        fetchHostels,
        addHostel,
        updateHostel,
        deleteHostel,
        getOwnerHostels
      }}
    >
      {children}
    </HostelContext.Provider>
  );
}

export function useHostels() {
  const context = useContext(HostelContext);

  if (!context) {
    throw new Error(
      'useHostels must be used inside HostelProvider'
    );
  }

  return context;
}
