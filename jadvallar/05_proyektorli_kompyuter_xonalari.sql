SELECT xona_raqami, sigimi, xona_turi
FROM auditoriyalar
WHERE xona_turi = 'Kompyuter xonasi' AND proyektor_bormi = TRUE
ORDER BY sigimi DESC
LIMIT 3 OFFSET 0;