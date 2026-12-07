SELECT guruh_nomi, kurs, talabalar_soni, talim_shakli
FROM guruhlar
WHERE kurs = 1 AND talabalar_soni BETWEEN 24 AND 30 AND NOT talim_shakli = 'Sirtqi';