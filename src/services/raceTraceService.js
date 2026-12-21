const API_URL = import.meta.env.VITE_RACE_TRACE_API_URL;

async function apiRequest(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

export const getRaces = () => apiRequest("/api/races");

export const getRaceOverview = (raceId) =>
  apiRequest(`/api/races/${raceId}/overview`);

export const getRaceResults = (raceId) =>
  apiRequest(`/api/races/${raceId}/results`);

export const getQualifyingResults = (raceId) =>
  apiRequest(`/api/races/${raceId}/qualifying`);

export const getGridComparison = (raceId) =>
  apiRequest(`/api/races/${raceId}/grid-comparison`);

export const getRaceHighlights = (raceId) =>
  apiRequest(`/api/races/${raceId}/highlights`);

export const getRaceLapDrivers = (raceId) =>
  apiRequest(`/api/races/${raceId}/laps`);

export const getDriverLapAnalysis = (raceId, driverId) =>
  apiRequest(`/api/races/${raceId}/laps/${driverId}`);

export const getPitstopDrivers = (raceId) =>
  apiRequest(`/api/races/${raceId}/pitstops`);

export const getDriverPitstopAnalysis = (raceId, driverId) =>
  apiRequest(`/api/races/${raceId}/pitstops/${driverId}`);

export const getDriverChampionship = () =>
  apiRequest("/api/championship/drivers");

export const getConstructorChampionship = () =>
  apiRequest("/api/championship/constructors");

export const getDrivers = () => apiRequest("/api/drivers");

export const getDriverPerformance = (driverId) =>
  apiRequest(`/api/drivers/${driverId}/performance`);
