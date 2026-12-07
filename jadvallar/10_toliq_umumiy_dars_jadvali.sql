SELECT 
    dj.hafta_kuni,
    dj.para_raqami,
    g.guruh_nomi,
    fn.fan_nomi,
    dj.dars_turi,
    a.xona_raqami,
    o.fish AS oqituvchi
FROM dars_jadvali dj
INNER JOIN guruhlar g ON dj.guruh_id = g.guruh_id
INNER JOIN fanlar fn ON dj.fan_id = fn.fan_id
INNER JOIN auditoriyalar a ON dj.auditoriya_id = a.auditoriya_id
INNER JOIN oqituvchilar o ON dj.oqituvchi_id = o.oqituvchi_id
ORDER BY dj.hafta_kuni, dj.para_raqami;