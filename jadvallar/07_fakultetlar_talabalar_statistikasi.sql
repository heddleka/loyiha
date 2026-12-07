SELECT 
    f.fakultet_nomi,
    COUNT(g.guruh_id) AS guruhlar_soni,
    SUM(g.talabalar_soni) AS jami_talabalar,
    ROUND(AVG(g.talabalar_soni), 1) AS ortacha_talaba
FROM fakultetlar f
JOIN guruhlar g ON f.fakultet_id = g.fakultet_id
GROUP BY f.fakultet_nomi
HAVING SUM(g.talabalar_soni) >= 25
ORDER BY jami_talabalar DESC;