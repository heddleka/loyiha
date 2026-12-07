SELECT jadval_id, guruh_id, fan_id, hafta_kuni, para_raqami
FROM dars_jadvali
WHERE hafta_kuni IN ('Dushanba', 'Seshanba') AND dars_turi <> 'Maruza'
ORDER BY para_raqami ASC;
