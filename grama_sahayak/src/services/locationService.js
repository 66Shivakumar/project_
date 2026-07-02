// GPS Location and State-Language Suggestion Service
import stateLanguageMap from '../data/stateLanguageMap.json';

const STATE_CAPITALS = [
  { name: "Telangana", lat: 17.3850, lon: 78.4867, lang: "Telugu" },
  { name: "Andhra Pradesh", lat: 16.5062, lon: 80.6480, lang: "Telugu" }, // Vijayawada / Amaravati area
  { name: "Tamil Nadu", lat: 13.0827, lon: 80.2707, lang: "Tamil" },
  { name: "Karnataka", lat: 12.9716, lon: 77.5946, lang: "Kannada" },
  { name: "Maharashtra", lat: 19.0760, lon: 72.8777, lang: "Marathi" },
  { name: "West Bengal", lat: 22.5726, lon: 88.3639, lang: "Bengali" },
  { name: "Kerala", lat: 8.5241, lon: 76.9366, lang: "Malayalam" },
  { name: "Delhi", lat: 28.6139, lon: 77.2090, lang: "Hindi" },
  { name: "Uttar Pradesh", lat: 26.8467, lon: 80.9462, lang: "Hindi" },
  { name: "Bihar", lat: 25.5941, lon: 85.1376, lang: "Hindi" },
  { name: "Rajasthan", lat: 26.9124, lon: 75.7873, lang: "Hindi" },
  { name: "Madhya Pradesh", lat: 23.2599, lon: 77.4126, lang: "Hindi" }
];

class LocationService {
  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
        },
        (error) => {
          reject(error);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    });
  }

  // Calculate nearest state capital offline using Euclidean distance
  getNearestStateOffline(lat, lon) {
    let nearest = null;
    let minDistance = Infinity;

    for (const capital of STATE_CAPITALS) {
      const dist = Math.sqrt(
        Math.pow(capital.lat - lat, 2) + Math.pow(capital.lon - lon, 2)
      );
      if (dist < minDistance) {
        minDistance = dist;
        nearest = capital;
      }
    }

    return nearest;
  }

  async detectStateAndLanguage() {
    try {
      const coords = await this.getCurrentPosition();
      
      // Try online reverse geocoding via Nominatim first
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${coords.lat}&lon=${coords.lon}&format=json`,
          {
            headers: {
              'User-Agent': 'GramaSahayakApp/1.0 (Government Scheme Assistant Rural)'
            }
          }
        );
        if (response.ok) {
          const data = await response.json();
          const address = data.address || {};
          const state = address.state || address.state_district || "";
          
          if (state) {
            // Find key match in our stateLanguageMap
            const matchedKey = Object.keys(stateLanguageMap).find(key => 
              state.toLowerCase().includes(key.toLowerCase()) || 
              key.toLowerCase().includes(state.toLowerCase())
            );

            if (matchedKey) {
              const language = stateLanguageMap[matchedKey];
              return {
                state: matchedKey,
                language,
                coords,
                method: 'online'
              };
            }
          }
        }
      } catch (err) {
        console.warn("Online reverse geocoding failed, falling back to offline lookup:", err);
      }

      // Offline capital distance fallback
      const nearest = this.getNearestStateOffline(coords.lat, coords.lon);
      if (nearest) {
        return {
          state: nearest.name,
          language: nearest.lang,
          coords,
          method: 'offline'
        };
      }

      throw new Error("Unable to map coordinates to a state.");
    } catch (error) {
      console.error("GPS detection error:", error);
      throw error;
    }
  }
}

export const locationService = new LocationService();
export default locationService;
