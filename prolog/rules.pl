% rules.pl
% Smart Home Energy Conservation Rules - Phase 3

% --- Core Categorization ---
categorize_total(Total, 'High') :- Total > 15.
categorize_total(Total, 'Medium') :- Total =< 15, Total > 8.
categorize_total(Total, 'Low') :- Total =< 8.

% predict_category(+AC_Hours, +Lights_Hours, +Appliance_Hours, -Category)
predict_category(AC_H, Light_H, App_H, Category) :-
    Total is AC_H * 1.5 + Light_H * 0.1 + App_H * 1.0,
    categorize_total(Total, Category).

% --- Smart Alerts ---
% alert(+AC_H, +Light_H, +App_H, +Weather, +TimeOfDay, -Alert)

alert(AC_H, _, _, 'Sunny', _, 'High energy alert: AC is running for over 6 hours during a sunny afternoon.') :-
    AC_H > 6.

alert(_, Light_H, _, _, 'Day', 'Inefficiency detected: Lights are ON for over 2 hours during daytime.') :-
    Light_H > 2.

alert(_, _, App_H, _, _, 'Heavy load warning: High-power appliances have been running for more than 4 hours.') :-
    App_H > 4.

alert(AC_H, Light_H, App_H, _, _, 'Critical consumption: Combined baseline usage exceeds 20kWh.') :-
    Total is AC_H * 1.5 + Light_H * 0.1 + App_H * 1.0,
    Total > 20.

% --- Smart Suggestions ---
% suggestion(+AC_H, +Light_H, +App_H, +Weather, +TimeOfDay, -Suggestion)

suggestion(AC_H, _, _, 'Sunny', 'Day', 'Reduce AC usage by setting the temperature to 24°C or using curtains to block sunlight.') :-
    AC_H > 4.

suggestion(_, Light_H, _, _, 'Day', 'Maximize natural light: Switch off interior lights during the day to save energy.') :-
    Light_H > 1.

suggestion(_, _, App_H, _, _, 'Shift heavy loads: Try running appliances like washing machines during off-peak night hours.') :-
    App_H > 3.

suggestion(AC_H, _, _, 'Cold', _, 'Consider reducing AC usage as the external temperature is already low.') :-
    AC_H > 2.

% --- Collection Wrappers ---
collect_alerts(AC_H, Light_H, App_H, Weather, TimeOfDay, AlertList) :-
    findall(A, alert(AC_H, Light_H, App_H, Weather, TimeOfDay, A), AlertList).

collect_suggestions(AC_H, Light_H, App_H, Weather, TimeOfDay, SugList) :-
    findall(S, suggestion(AC_H, Light_H, App_H, Weather, TimeOfDay, S), SugList).

% --- Next Day Prediction ---
predict_tomorrow(AvgAC, AvgLights, AvgAppliance, 'Sunny', TomorrowCategory) :-
    Total is AvgAC * 1.8 + AvgLights * 0.05 + AvgAppliance * 1.2,
    categorize_total(Total, TomorrowCategory).
    
predict_tomorrow(AvgAC, AvgLights, AvgAppliance, 'Cold', TomorrowCategory) :-
    Total is AvgAC * 0.4 + AvgLights * 0.2 + AvgAppliance * 1.8,
    categorize_total(Total, TomorrowCategory).
    
predict_tomorrow(AvgAC, AvgLights, AvgAppliance, _, TomorrowCategory) :-
    Total is AvgAC * 1.5 + AvgLights * 0.1 + AvgAppliance * 1.0,
    categorize_total(Total, TomorrowCategory).
