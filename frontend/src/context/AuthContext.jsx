
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

const AuthContext = createContext(null);

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const emptyProfile = {
  phone: '',
  occupation: '',
  organization: '',
  preferredArea: '',
  budget: '',
  roomPreference: '',
  moveInDate: ''
};

const PROFILE_STORAGE_KEY = 'hostelhub_profiles';

const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('hostelhub_user')) || null;
  } catch {
    return null;
  }
};

const getAllProfiles = () => {
  try {
    return JSON.parse(
      localStorage.getItem(PROFILE_STORAGE_KEY) || '{}'
    );
  } catch {
    return {};
  }
};

const getExistingProfile = (email) => {
  const profiles = getAllProfiles();
  const emailKey = email.toLowerCase();

  if (profiles[emailKey]) {
    return {
      ...emptyProfile,
      ...profiles[emailKey]
    };
  }

  const savedUser = getSavedUser();

  if (
    savedUser &&
    savedUser.email?.toLowerCase() === emailKey
  ) {
    return {
      ...emptyProfile,
      ...(savedUser.profile || {})
    };
  }

  return { ...emptyProfile };
};

const saveProfile = (email, profile) => {
  const profiles = getAllProfiles();

  profiles[email.toLowerCase()] = {
    ...emptyProfile,
    ...profile
  };

  localStorage.setItem(
    PROFILE_STORAGE_KEY,
    JSON.stringify(profiles)
  );
};

// CONVERT BACKEND SNAKE_CASE TO FRONTEND camelCase
const formatProfile = (data) => ({
  phone: data.phone || '',
  occupation: data.occupation || '',
  organization: data.organization || '',
  preferredArea: data.preferred_area || '',
  budget: data.budget || '',
  roomPreference: data.room_preference || '',
  moveInDate: data.move_in_date || ''
});

// CONVERT FRONTEND camelCase TO BACKEND snake_case
const prepareProfileForAPI = (profile) => {
  const result = {};

  const fieldMap = {
    phone: 'phone',
    occupation: 'occupation',
    organization: 'organization',
    preferredArea: 'preferred_area',
    budget: 'budget',
    roomPreference: 'room_preference',
    moveInDate: 'move_in_date'
  };

  Object.entries(profile).forEach(([key, value]) => {
    if (fieldMap[key]) {
      result[fieldMap[key]] = value;
    }
  });

  return result;
};

// FETCH PROFILE FROM POSTGRESQL
const getProfileFromAPI = async (token) => {
  const response = await fetch(`${API_BASE}/api/profile/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error('Unable to fetch profile.');
  }

  const data = await response.json();
  return formatProfile(data);
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);
  const [loading, setLoading] = useState(false);

  // REFRESH PROFILE FROM DATABASE WHEN AN EXISTING SESSION LOADS
  useEffect(() => {
    const refreshProfile = async () => {
      const token = localStorage.getItem('hostelhub_token');

      if (!user || !token) return;

      try {
        const profile = await getProfileFromAPI(token);

        saveProfile(user.email, profile);

        setUser((currentUser) => {
          if (
            !currentUser ||
            currentUser.email !== user.email
          ) {
            return currentUser;
          }

          return {
            ...currentUser,
            profile
          };
        });
      } catch (error) {
        console.error('Profile loading error:', error);
      }
    };

    refreshProfile();
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem(
        'hostelhub_user',
        JSON.stringify(user)
      );
    } else {
      localStorage.removeItem('hostelhub_user');
    }
  }, [user]);

  // REGISTER CUSTOMER OR OWNER
  const register = async (name, email, password, role) => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE}/api/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            password,
            role
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.detail || 'Registration failed.'
        };
      }

      localStorage.setItem(
        'hostelhub_token',
        data.access_token
      );

      let profile = getExistingProfile(data.user.email);

      try {
        profile = await getProfileFromAPI(data.access_token);
      } catch (error) {
        console.error('Initial profile loading error:', error);
      }

      saveProfile(data.user.email, profile);

      const loggedInUser = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        profile
      };

      setUser(loggedInUser);

      return {
        success: true,
        user: loggedInUser
      };
    } catch (error) {
      console.error('Registration error:', error);

      return {
        success: false,
        message: 'Unable to connect to the server. Please try again.'
      };
    } finally {
      setLoading(false);
    }
  };

  // LOGIN CUSTOMER OR OWNER
  const login = async (email, password, selectedRole) => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE}/api/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.detail || 'Invalid email or password.'
        };
      }

      if (data.user.role !== selectedRole) {
        return {
          success: false,
          message: 'Please select the correct account type.'
        };
      }

      localStorage.setItem(
        'hostelhub_token',
        data.access_token
      );

      let profile = getExistingProfile(data.user.email);

      try {
        profile = await getProfileFromAPI(data.access_token);
      } catch (error) {
        console.error('Profile loading error:', error);
      }

      saveProfile(data.user.email, profile);

      const loggedInUser = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        profile
      };

      setUser(loggedInUser);

      return {
        success: true,
        user: loggedInUser
      };
    } catch (error) {
      console.error('Login error:', error);

      return {
        success: false,
        message: 'Unable to connect to the server. Please try again.'
      };
    } finally {
      setLoading(false);
    }
  };

  // UPDATE PROFILE IN POSTGRESQL
  const updateProfile = async (profileData) => {
    if (!user) {
      return {
        success: false,
        message: 'Please log in first.'
      };
    }

    const token = localStorage.getItem('hostelhub_token');

    if (!token) {
      return {
        success: false,
        message: 'Session expired. Please log in again.'
      };
    }

    try {
      const response = await fetch(
        `${API_BASE}/api/profile/me`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(
            prepareProfileForAPI(profileData)
          )
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.detail || 'Unable to save profile.'
        };
      }

      const updatedProfile = formatProfile(data);

      saveProfile(user.email, updatedProfile);

      const updatedUser = {
        ...user,
        profile: updatedProfile
      };

      setUser(updatedUser);

      return {
        success: true,
        profile: updatedProfile
      };
    } catch (error) {
      console.error('Profile update error:', error);

      return {
        success: false,
        message: 'Unable to connect to the server. Please try again.'
      };
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem('hostelhub_token');
    localStorage.removeItem('hostelhub_user');

    // Keep the locally cached profile
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        setLoading,
        register,
        login,
        logout,
        updateProfile,
        isAuthenticated: Boolean(user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
}
