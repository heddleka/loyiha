SELECT fan_nomi, kredit, maruza_soati, amaliyot_soati
FROM fanlar
WHERE fan_nomi LIKE '%matematika%' OR kredit IN (5, 6);