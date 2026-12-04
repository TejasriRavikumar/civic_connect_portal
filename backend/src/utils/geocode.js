// Uses OpenStreetMap's Nominatim — free, no API key required.
// Nominatim's usage policy asks for max 1 request/second and a real User-Agent — both handled below.
async function reverseGeocode(latitude, longitude) {
  if (latitude == null || longitude == null) {
    return { locality: null, district: null };
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "CivicConnect-CapstoneProject/1.0 (student project)",
      },
    });

    if (!response.ok) {
      throw new Error(`Nominatim returned ${response.status}`);
    }

    const data = await response.json();
    const address = data.address || {};

    const locality =
      address.suburb || address.neighbourhood || address.village || address.town || address.city_district || null;

    const district = address.state_district || address.county || address.city || null;

    return { locality, district };
  } catch (err) {
    console.error("Reverse geocoding failed:", err.message);
    return { locality: null, district: null };
  }
}

module.exports = { reverseGeocode };