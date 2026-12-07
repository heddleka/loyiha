SELECT 
    a.xona_raqami,
    a.xona_turi,
    a.sigimi,
    COUNT(dj.jadval_id) AS biriktirilgan_darslar
FROM auditoriyalar a
LEFT JOIN dars_jadvali dj ON a.auditoriya_id = dj.auditoriya_id
GROUP BY a.auditoriya_id, a.xona_raqami, a.xona_turi, a.sigimi
ORDER BY biriktirilgan_darslar DESC;
