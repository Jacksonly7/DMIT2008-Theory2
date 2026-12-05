function toTitleCase(value = "") {
  return value.replace(/\w\S*/g, (txt) => {
    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
  });
}

export function getWeatherLocationFromProfile(profile) {
    const customLocation = profile?.weather?.location?.trim();
    if (customLocation) {
        return toTitleCase(customLocation);
    }

   const timeZone = profile?.timeZone?.zone;
    if (timeZone && timeZone.includes("/")) {
    const cityFromTimeZone = timeZone.split("/")[1].replace(/_/g, " ");
        if (cityFromTimeZone) {
            return toTitleCase(cityFromTimeZone);
        }
    }

    const contactLocation = profile?.contacts?.location?.trim();
    return contactLocation  || "Unknown";
}

export async function getWeatherForProfile(profile, apiKey) {
    const location = getWeatherLocationFromProfile(profile);
    if (!apiKey) {
        return {
            location,
            error: "Add your weather API key in local environment settings to show live weather.",
        };
    }

     const weatherUrl = new URL("https://api.openweathermap.org/data/2.5/weather");
    weatherUrl.searchParams.set("q", location);
    weatherUrl.searchParams.set("units", "metric");
    weatherUrl.searchParams.set("appid", apiKey);
  try {
    const response = await fetch(weatherUrl.toString());
    if (!response.ok) {
        throw new Error("OpenWeather request failed with " + response.status);
    }


        const data = await response.json();
        const current = data?.weather?.[0] || {};
        const locationLabel = [data?.name, data?.sys?.country]
            .filter(Boolean)
            .join(", ");

        return {
            location: locationLabel || location,
            temperatureC: data?.main?.temp ?? null,
            description: toTitleCase(current?.description || ""),
            iconUrl: current?.icon
                ? `https://openweathermap.org/img/wn/${current.icon}@2x.png`
                : null,
        };
    } catch (error) {
        console.error("Weather request failed:", error.message);
        return {
            location,
            error: "Unable to load current weather right now.",
        };
    }
}
