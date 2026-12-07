SELECT 
    xona_turi,
    COUNT(auditoriya_id) AS xonalar_soni,
    SUM(sigimi) AS umumiy_sigim,
    MAX(sigimi) AS eng_katta_sigim
FROM auditoriyalar
GROUP BY xona_turi
HAVING AVG(sigimi) > 25;