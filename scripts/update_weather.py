#!/usr/bin/env python3
"""Store the Copenhagen forecast from Open-Meteo (CC BY 4.0, free for non-commercial use) in data/weather.json.

Hourly values are kept for three days, so a visitor always sees the forecast for the current hour
with its own date, even when the last refresh is some hours old.
"""
import json
import sys

from livelib import fetch, load, save, save_status

URL = ("https://api.open-meteo.com/v1/forecast?latitude=55.6761&longitude=12.5683&timezone=Europe%2FCopenhagen&wind_speed_unit=ms&forecast_days=6"
       "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,is_day"
       "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset")


def main():
    source = {"name": "Open-Meteo", "ok": True, "records": 0, "error": None}
    changed = False
    try:
        d = json.loads(fetch(URL))
        h, dd = d["hourly"], d["daily"]
        hours = [{"time": t, "temp": round(h["temperature_2m"][i]), "rain": h["precipitation_probability"][i], "code": h["weather_code"][i],
                  "wind": round(h["wind_speed_10m"][i]), "day": h["is_day"][i]} for i, t in enumerate(h["time"][:72])]
        days = [{"date": t, "code": dd["weather_code"][i], "max": round(dd["temperature_2m_max"][i]), "min": round(dd["temperature_2m_min"][i]),
                 "rain": dd["precipitation_probability_max"][i], "wind": round(dd["wind_speed_10m_max"][i]), "sunrise": dd["sunrise"][i][11:], "sunset": dd["sunset"][i][11:]}
                for i, t in enumerate(dd["time"])]
        assert len(hours) == 72 and len(days) == 6 and all(-40 < x["temp"] < 45 for x in hours), "implausible forecast"
        source["records"] = len(hours)
        changed = save("weather.json", {"place": "København", "source_name": "Open-Meteo", "source_url": "https://open-meteo.com/", "hours": hours, "days": days})
    except Exception as e:
        source.update(ok=False, error=f"{type(e).__name__}: {e}"[:160], records=len(load("weather.json", {}).get("hours", [])))
    save_status("weather", changed, {"open-meteo": source}, {"total": source["records"]})
    if not source["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
