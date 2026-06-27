import sys
from pyswip import Prolog


class PrologEngine:
    def __init__(self, pl_file_path):
        self.prolog = Prolog()
        try:
            # We must use raw string or forward slashes for Prolog paths on Windows
            pl_file_path_eval = pl_file_path.replace("\\", "/")
            self.prolog.consult(pl_file_path_eval)
        except Exception as e:
            print(f"Failed to load prolog file {pl_file_path}: {e}")
            sys.exit(1)

    def predict_category(self, ac_hours, lights_hours, appliance_hours):
        try:
            ac_h = float(ac_hours)
            l_h = float(lights_hours)
            app_h = float(appliance_hours)
            query = f"predict_category({ac_h}, {l_h}, {app_h}, Category)"
            res = list(self.prolog.query(query))
            if res:
                return res[0]["Category"]
            return "Unknown"
        except Exception as e:
            print(f"Prolog inference fail: {e}")
            return "Error"

    def get_suggestions(
        self, ac_hours, lights_hours, appliance_hours, weather, time_of_day
    ):
        try:
            ac_h = float(ac_hours)
            l_h = float(lights_hours)
            app_h = float(appliance_hours)
            weather_str = f"'{weather}'"
            time_str = f"'{time_of_day}'"
            # It returns a list inside the Prolog result.
            query = f"collect_suggestions({ac_h}, {l_h}, {app_h}, {weather_str}, {time_str}, SuggestionsList)"
            res = list(self.prolog.query(query))

            suggestions = []
            if res and "SuggestionsList" in res[0]:
                raw_sugs = res[0]["SuggestionsList"]
                # Decode byte-strings if necessary
                for s in raw_sugs:
                    if isinstance(s, bytes):
                        suggestions.append(s.decode("utf-8"))
                    else:
                        suggestions.append(str(s))

            return list(set(suggestions))
        except Exception as e:
            print(f"Prolog suggestion fail: {e}")
            return ["Unable to generate suggestions at this time."]

    def get_alerts(self, ac_hours, lights_hours, appliance_hours, weather, time_of_day):
        try:
            ac_h = float(ac_hours)
            l_h = float(lights_hours)
            app_h = float(appliance_hours)
            weather_str = f"'{weather}'"
            time_str = f"'{time_of_day}'"
            query = f"collect_alerts({ac_h}, {l_h}, {app_h}, {weather_str}, {time_str}, AlertList)"
            res = list(self.prolog.query(query))

            alerts = []
            if res and "AlertList" in res[0]:
                raw_alerts = res[0]["AlertList"]
                for a in raw_alerts:
                    if isinstance(a, bytes):
                        alerts.append(a.decode("utf-8"))
                    else:
                        alerts.append(str(a))

            return list(set(alerts))
        except Exception as e:
            print(f"Prolog alerts fail: {e}")
            return []

    def predict_tomorrow(self, avg_ac, avg_lights, avg_appliance, expected_weather):
        try:
            query = f"predict_tomorrow({avg_ac}, {avg_lights}, {avg_appliance}, '{expected_weather}', Category)"
            res = list(self.prolog.query(query))
            if res:
                return res[0]["Category"]
            return "Unknown"
        except Exception as e:
            print(f"Prolog tomorrow prediction fail: {e}")
            return "Error"
