SELECT 
    hafta_kuni,
    COUNT(jadval_id) AS darslar_soni,
    MIN(para_raqami) AS birinchi_para,
    MAX(para_raqami) AS oxirgi_para
FROM dars_jadvali
GROUP BY hafta_kuni
HAVING COUNT(jadval_id) >= 2;
