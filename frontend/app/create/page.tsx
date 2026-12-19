'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { apiFetch } from '@/lib/api';
import { logger } from '@/lib/logger';
import { syncAuthenticatedUser } from '@/lib/userSync';
import { POLL_CATEGORIES } from '@/lib/pollCategories';

interface LocationOption { id: number; name: string; }

export default function CreatePollPage() {
  const { getAccessTokenSilently, isAuthenticated, loginWithRedirect, user } = useAuth0();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [loading, setLoading] = useState(false);

  // Location states
  const [countries, setCountries] = useState<LocationOption[]>([]);
  const [states, setStates] = useState<LocationOption[]>([]);
  const [districts, setDistricts] = useState<LocationOption[]>([]);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [districtsError, setDistrictsError] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<number | ''>('');
  const [selectedState, setSelectedState] = useState<number | ''>('');
  const [selectedDistrict, setSelectedDistrict] = useState<number | ''>('');
  const districtRequestId = useRef(0);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const res = await apiFetch('/api/locations/countries');
      if (res.ok) {
        const data = await res.json();
        setCountries(data.map((c: any) => ({ id: c.id, name: c.name })));
        // Auto-select India if present
        const india = data.find((c: any) => c.code === 'IN');
        if (india) {
          setSelectedCountry(india.id);
          fetchStates(india.id);
        }
      }
    } catch (error) { logger.error('Failed to fetch countries', error); }
  };

  const fetchStates = async (countryId: number) => {
    try {
      const res = await apiFetch(`/api/locations/countries/${countryId}/states`);
      if (res.ok) {
        const data = await res.json();
        setStates(data.map((s: any) => ({ id: s.id, name: s.name })));
        setDistricts([]);
        setSelectedState('');
        setSelectedDistrict('');
      }
    } catch (error) { logger.error('Failed to fetch states', error, { countryId }); }
  };

  const fetchDistricts = async (stateId: number) => {
    const requestId = ++districtRequestId.current;
    setLoadingDistricts(true);
    setDistrictsError(false);
    setDistricts([]);
    setSelectedDistrict('');

    try {
      const res = await apiFetch(`/api/locations/states/${stateId}/districts`);
      if (requestId !== districtRequestId.current) return;

      if (res.ok) {
        const data = await res.json();
        if (requestId !== districtRequestId.current) return;
        setDistricts(data.map((d: any) => ({ id: d.id, name: d.name })));
      } else {
        setDistrictsError(true);
      }
    } catch (error) {
      if (requestId !== districtRequestId.current) return;
      logger.error('Failed to fetch districts', error, { stateId });
      setDistrictsError(true);
    } finally {
      if (requestId === districtRequestId.current) setLoadingDistricts(false);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const addOptionField = () => {
    setOptions([...options, '']);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      loginWithRedirect();
      return;
    }

    // Validate end date is after start date
    if (new Date(endTime) <= new Date(startTime)) {
      alert('End date and time must be after start date and time.');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const token = await getAccessTokenSilently();
      if (!token) throw new Error('Auth0 did not return an access token');
      await syncAuthenticatedUser(token, user);
      const response = await apiFetch('/api/polls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          category,
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
          options: options.filter(opt => opt.trim() !== ''),
          countryId: selectedCountry || null,
          stateId: selectedState || null,
          districtId: selectedDistrict || null,
        }),
      });

      if (response.ok) {
        router.push('/explore');
      } else {
        alert(`Failed to create poll (HTTP ${response.status})`);
      }
    } catch (error) {
      logger.error('Failed to create poll', error);
      alert(error instanceof Error ? error.message : 'Failed to create poll');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="max-w-2xl mx-auto p-8 bg-white dark:bg-slate-900 shadow-sm rounded-2xl mt-24 mb-12">
        <h2 className="text-3xl font-bold mb-6 text-primary">Create a New Poll</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Poll Title / Question</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
            placeholder="e.g., What is your primary mode of transport?"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Short Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
            placeholder="Add context to your poll..."
          />
        </div>

        <div>
          <label htmlFor="poll-category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
          <select
            id="poll-category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
          >
            <option value="">Select a category</option>
            {POLL_CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Start Date & Time</label>
            <input
              type="datetime-local"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">End Date & Time</label>
            <input
              type="datetime-local"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Location Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Poll Location</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Country</label>
              <select
                value={selectedCountry}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : '';
                  setSelectedCountry(val);
                  setStates([]);
                  setSelectedState('');
                  setDistricts([]);
                  setSelectedDistrict('');
                  setLoadingDistricts(false);
                  setDistrictsError(false);
                  districtRequestId.current += 1;
                  if (val) fetchStates(val);
                }}
                className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
              >
                <option value="">Select Country</option>
                {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">State / Union Territory</label>
              <select
                value={selectedState}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : '';
                  setSelectedState(val);
                  if (val) fetchDistricts(val);
                  else {
                    districtRequestId.current += 1;
                    setDistricts([]);
                    setSelectedDistrict('');
                    setLoadingDistricts(false);
                    setDistrictsError(false);
                  }
                }}
                disabled={states.length === 0}
                className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
              >
                <option value="">Select State / Union Territory</option>
                {states.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">District</label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value ? Number(e.target.value) : '')}
                disabled={!selectedState || loadingDistricts || districtsError || districts.length === 0}
                className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
              >
                <option value="">
                  {!selectedState
                    ? 'Select a state first'
                    : loadingDistricts
                      ? 'Loading districts...'
                      : districtsError
                        ? 'Could not load districts'
                        : districts.length === 0
                          ? 'No districts available for this state'
                          : 'Select District'}
                </option>
                {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {districtsError && selectedState && (
                <button
                  type="button"
                  onClick={() => fetchDistricts(Number(selectedState))}
                  className="mt-2 text-sm text-accent underline"
                >
                  Retry loading districts
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Voting Options</label>
          {options.map((option, index) => (
            <input
              key={index}
              type="text"
              required
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              className="w-full border border-gray-600 dark:border-gray-400 rounded-lg p-3 mb-3 focus:ring-2 focus:ring-accent outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
              placeholder={`Option ${index + 1}`}
            />
          ))}
          <button
            type="button"
            onClick={addOptionField}
            className="text-accent font-medium text-sm hover:underline"
          >
            + Add Another Option
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary-600 py-3 font-semibold text-white transition hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Creating...' : 'Publish Poll'}
        </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
