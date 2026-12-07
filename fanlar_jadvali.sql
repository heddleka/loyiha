CREATE TABLE fakultetlar (
    fakultet_id SERIAL PRIMARY KEY,
    fakultet_nomi VARCHAR(120) NOT NULL UNIQUE,
    dekan_fish VARCHAR(100) NOT NULL,
    bino_raqami VARCHAR(20) DEFAULT 'A-bino',
    tashkil_yil INT CHECK (tashkil_yil >= 1990)
);

CREATE TABLE guruhlar (
    guruh_id SERIAL PRIMARY KEY,
    guruh_nomi VARCHAR(30) NOT NULL UNIQUE,
    fakultet_id INT NOT NULL REFERENCES fakultetlar(fakultet_id) ON DELETE CASCADE,
    kurs INT NOT NULL CHECK (kurs BETWEEN 1 AND 4),
    talabalar_soni INT NOT NULL CHECK (talabalar_soni BETWEEN 10 AND 40),
    talim_shakli VARCHAR(20) DEFAULT 'Kunduzgi' CHECK (talim_shakli IN ('Kunduzgi', 'Sirtqi', 'Kechki'))
);

CREATE TABLE fanlar (
    fan_id SERIAL PRIMARY KEY,
    fan_nomi VARCHAR(120) NOT NULL UNIQUE,
    fakultet_id INT NOT NULL REFERENCES fakultetlar(fakultet_id) ON DELETE RESTRICT,
    kredit INT NOT NULL CHECK (kredit BETWEEN 2 AND 8),
    maruza_soati INT NOT NULL CHECK (maruza_soati >= 0),
    amaliyot_soati INT NOT NULL CHECK (amaliyot_soati >= 0)
);

CREATE TABLE auditoriyalar (
    auditoriya_id SERIAL PRIMARY KEY,
    xona_raqami VARCHAR(20) NOT NULL UNIQUE,
    bino VARCHAR(30) NOT NULL DEFAULT 'Asosiy bino',
    sigimi INT NOT NULL CHECK (sigimi >= 15),
    xona_turi VARCHAR(30) NOT NULL CHECK (xona_turi IN ('Maruza zali', 'Kompyuter xonasi', 'Laboratoriya', 'Oddiy xona')),
    proyektor_bormi BOOLEAN DEFAULT TRUE
);

CREATE TABLE oqituvchilar (
    oqituvchi_id SERIAL PRIMARY KEY,
    fish VARCHAR(100) NOT NULL,
    ilmiy_daraja VARCHAR(50) DEFAULT 'Katta oqituvchi',
    telefon VARCHAR(20) UNIQUE,
    tajriba_yili INT CHECK (tajriba_yili >= 0)
);

CREATE TABLE dars_jadvali (
    jadval_id SERIAL PRIMARY KEY,
    guruh_id INT NOT NULL REFERENCES guruhlar(guruh_id) ON DELETE CASCADE,
    fan_id INT NOT NULL REFERENCES fanlar(fan_id) ON DELETE CASCADE,
    auditoriya_id INT NOT NULL REFERENCES auditoriyalar(auditoriya_id) ON DELETE RESTRICT,
    oqituvchi_id INT NOT NULL REFERENCES oqituvchilar(oqituvchi_id) ON DELETE RESTRICT,
    hafta_kuni VARCHAR(20) NOT NULL CHECK (hafta_kuni IN ('Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba')),
    para_raqami INT NOT NULL CHECK (para_raqami BETWEEN 1 AND 6),
    dars_turi VARCHAR(20) NOT NULL CHECK (dars_turi IN ('Maruza', 'Amaliyot', 'Laboratoriya')),
    UNIQUE (auditoriya_id, hafta_kuni, para_raqami),
    UNIQUE (guruh_id, hafta_kuni, para_raqami)
);

INSERT INTO fakultetlar (fakultet_nomi, dekan_fish, bino_raqami, tashkil_yil) VALUES
('Axborot texnologiyalari', 'Karimov Rustam Anvarovich', 'A-bino', 2015),
('Iqtisodiyot va moliya', 'Tursunova Dilnoza Baxtiyorovna', 'B-bino', 2008),
('Amaliy matematika', 'Qodirov Jamshid Shavkatovich', 'A-bino', 2012),
('Xorijiy tillar', 'Raximova Malika Sobirovna', 'C-bino', 2005),
('Muhandislik va energetika', 'Sattorov Otabek Kamilovich', 'D-bino', 2018),
('Biologiya va kimyo', 'Ismoilova Nigora Farxodovna', 'E-bino', 2010),
('Tarix va falsafa', 'Normurodov Azizbek Alisherovich', 'C-bino', 2001),
('Yurisprudensiya', 'Xolmatov Bobur Mansurovich', 'B-bino', 2019);

INSERT INTO guruhlar (guruh_nomi, fakultet_id, kurs, talabalar_soni, talim_shakli) VALUES
('25-SATT-01', 1, 1, 26, 'Kunduzgi'),
('25-SATT-02', 1, 1, 25, 'Kunduzgi'),
('24-ATT-01', 1, 2, 28, 'Kunduzgi'),
('23-KI-03', 1, 3, 22, 'Kechki'),
('25-IQT-01', 2, 1, 30, 'Kunduzgi'),
('24-MOLIYA-02', 2, 2, 24, 'Sirtqi'),
('25-MAT-01', 3, 1, 20, 'Kunduzgi'),
('24-XT-04', 4, 2, 18, 'Kunduzgi'),
('25-MUH-01', 5, 1, 29, 'Kunduzgi'),
('23-YUR-02', 8, 3, 27, 'Kunduzgi');

INSERT INTO fanlar (fan_nomi, fakultet_id, kredit, maruza_soati, amaliyot_soati) VALUES
('Malumotlar bazasi va SQL', 1, 6, 30, 30),
('Algoritmlar va malumotlar tuzilmasi', 1, 6, 30, 30),
('Operatsion tizimlar va Linux', 1, 5, 24, 36),
('Kompyuter tarmoqlari', 1, 5, 24, 24),
('Oliy matematika', 3, 6, 36, 36),
('Diskret matematika', 3, 4, 20, 20),
('Mikroiqtisodiyot', 2, 4, 24, 24),
('Ingliz tili (IT uchun)', 4, 4, 0, 48),
('Dasturlash asoslari (C/C++)', 1, 6, 30, 45),
('Kiberxavfsizlik asoslari', 1, 4, 20, 20);

INSERT INTO auditoriyalar (xona_raqami, bino, sigimi, xona_turi, proyektor_bormi) VALUES
('A-101', 'A-bino', 80, 'Maruza zali', TRUE),
('A-204', 'A-bino', 30, 'Kompyuter xonasi', TRUE),
('A-205', 'A-bino', 28, 'Kompyuter xonasi', TRUE),
('A-302', 'A-bino', 35, 'Oddiy xona', FALSE),
('B-105', 'B-bino', 90, 'Maruza zali', TRUE),
('B-210', 'B-bino', 32, 'Oddiy xona', TRUE),
('C-112', 'C-bino', 25, 'Oddiy xona', FALSE),
('D-401', 'D-bino', 30, 'Laboratoriya', TRUE),
('A-208', 'A-bino', 30, 'Kompyuter xonasi', TRUE),
('E-104', 'E-bino', 40, 'Laboratoriya', FALSE);

INSERT INTO oqituvchilar (fish, ilmiy_daraja, telefon, tajriba_yili) VALUES
('Abdullayev Sardorbek Toxirovich', 'Dotsent', NULL, 12),
('Mirzayeva Gulnoza Shuxratovna', 'Katta oqituvchi', NULL, 8),
('Yusupov Baxrom Ravshanovich', 'Professor', NULL, 20),
('Nazarova Sevara Ilxomovna', 'Assistent', NULL, 3),
('Ergashev Zafarjon Olimovich', 'Dotsent', NULL, 14),
('Kamolova Feruza Rustamovna', 'Katta oqituvchi', NULL, 7),
('Toshpolatov Bekzod Sanjarovich', 'Assistent', NULL, 2),
('Raxmatullayev Davronbek Akmalovich', 'Dotsent', NULL, 11);

INSERT INTO dars_jadvali (guruh_id, fan_id, auditoriya_id, oqituvchi_id, hafta_kuni, para_raqami, dars_turi) VALUES
(1, 1, 1, 1, 'Dushanba', 1, 'Maruza'),
(1, 1, 2, 1, 'Dushanba', 2, 'Amaliyot'),
(1, 9, 3, 2, 'Seshanba', 1, 'Laboratoriya'),
(1, 5, 4, 3, 'Chorshanba', 2, 'Maruza'),
(1, 8, 7, 6, 'Payshanba', 3, 'Amaliyot'),
(2, 1, 1, 1, 'Dushanba', 3, 'Maruza'),
(2, 2, 2, 5, 'Seshanba', 2, 'Amaliyot'),
(3, 3, 9, 8, 'Chorshanba', 1, 'Laboratoriya'),
(3, 4, 3, 8, 'Juma', 2, 'Amaliyot'),
(5, 7, 5, 4, 'Payshanba', 1, 'Maruza'),
(7, 5, 6, 3, 'Juma', 1, 'Amaliyot'),
(9, 6, 4, 7, 'Shanba', 2, 'Amaliyot');


UPDATE guruhlar
SET talabalar_soni = 28
WHERE guruh_nomi = '25-SATT-01';

UPDATE dars_jadvali
SET auditoriya_id = 9, para_raqami = 4
WHERE jadval_id = 5 AND hafta_kuni = 'Payshanba';

DELETE FROM dars_jadvali
WHERE hafta_kuni = 'Shanba' AND para_raqami = 2;
