#!/usr/bin/env python3
"""Store a short Open-Meteo forecast (CC BY 4.0) for every live city in data/europe/cities.json.

Writes data/europe/weather.json. One request covers all cities. A failed request keeps the last
valid forecast and is recorded in data/status/europe_weather.json; nothing is ever invented.
"""
import json
import sys
import urllib.parse

from livelib import fetch, load, save, save_status


def main():
    cities = [c for c in load("europe/cities.json", {"cities": []})["cities"] if c.get("status") == "live"]
    source = {"name": "Open-Meteo", "ok": True, "records": 0, "error": None}
    changed = False
    try:
        q = urllib.parse.urlencode({
            "latitude": ",".join(str(c["lat"]) for c in cities),
            "longitude": ",".join(str(c["lon"]) for c in cities),
            "timezone": ",".join(c["tz"] for c in cities),
            "wind_speed_unit": "ms", "forecast_days": 4,
            "current": "temperature_2m,weather_code,wind_speed_10m,is_day",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
        })
        data = json.loads(fetch("https://api.open-meteo.com/v1/forecast?" + q))
        if isinstance(data, dict):
            data = [data]
        assert len(data) == len(cities), "city count mismatch"
        out = {}
        for c, d in zip(cities, data):
            cur, dd = d["current"], d["daily"]
            assert -45 < cur["temperature_2m"] < 45, f"implausible temperature for {c['id']}"
            out[c["id"]] = {
                "now": {"time": cur["time"], "temp": round(cur["temperature_2m"]), "code": cur["weather_code"],
                        "wind": round(cur["wind_speed_10m"]), "day": cur["is_day"]},
                "days": [{"date": t, "code": dd["weather_code"][i], "max": round(dd["temperature_2m_max"][i]),
                          "min": round(dd["temperature_2m_min"][i]), "rain": dd["precipitation_probability_max"][i],
                          "sunrise": dd["sunrise"][i][11:], "sunset": dd["sunset"][i][11:]} for i, t in enumerate(dd["time"])],
            }
        source["records"] = len(out)
        changed = save("europe/weather.json", {"source_name": "Open-Meteo", "source_url": "https://open-meteo.com/",
                                                "license": "CC BY 4.0", "cities": out})
    except Exception as e:
        source.update(ok=False, error=f"{type(e).__name__}: {e}"[:160],
                      records=len(load("europe/weather.json", {}).get("cities", {})))
    save_status("europe_weather", changed, {"open-meteo": source}, {"total": source["records"]})
    if not source["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
