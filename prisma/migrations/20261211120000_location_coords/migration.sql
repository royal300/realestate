ALTER TABLE `Location` ADD COLUMN `lat` DOUBLE NULL, ADD COLUMN `lng` DOUBLE NULL;

-- Pins for the seeded localities (admin can edit them in Locations).
UPDATE `Location` SET `lat` = 22.7226, `lng` = 88.4807 WHERE `slug` = 'barasat';
UPDATE `Location` SET `lat` = 22.6969, `lng` = 88.4524 WHERE `slug` = 'madhyamgram';
UPDATE `Location` SET `lat` = 22.5806, `lng` = 88.4610 WHERE `slug` = 'new-town';
UPDATE `Location` SET `lat` = 22.6197, `lng` = 88.4339 WHERE `slug` = 'rajarhat';
UPDATE `Location` SET `lat` = 22.5867, `lng` = 88.4171 WHERE `slug` = 'salt-lake';
UPDATE `Location` SET `lat` = 22.5726, `lng` = 88.3639 WHERE `slug` = 'kolkata';
UPDATE `Location` SET `lat` = 22.7644, `lng` = 88.3776 WHERE `slug` = 'barrackpore';
UPDATE `Location` SET `lat` = 22.5958, `lng` = 88.2636 WHERE `slug` = 'howrah';
UPDATE `Location` SET `lat` = 22.8333, `lng` = 88.6333 WHERE `slug` = 'habra';
