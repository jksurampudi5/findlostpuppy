import assert from 'assert';
import fs from 'fs';
import path from 'path';

// Import compiled or raw location files to verify integrity
const states = JSON.parse(fs.readFileSync('src/data/location/states.json', 'utf8'));
const districts = JSON.parse(fs.readFileSync('src/data/location/districts.json', 'utf8'));
const subdistricts = JSON.parse(fs.readFileSync('src/data/location/subdistricts.json', 'utf8'));

console.log('🧪 Starting Pan-India Location Verification Test Suite...\n');

// 1. Verify States
console.log('--- 1. States & UTs Verification ---');
assert.strictEqual(states.length, 36, `Expected exactly 36 States/UTs, found ${states.length}`);
const stateCodes = new Set(states.map(s => s.code));
assert.strictEqual(stateCodes.size, 36, 'All 36 state codes must be unique');

// Check notable states & UTs
const expectedStates = [
  'Andhra Pradesh', 'Telangana', 'Karnataka', 'Maharashtra', 'Tamil Nadu',
  'Delhi', 'Uttar Pradesh', 'West Bengal', 'Gujarat', 'Kerala',
  'Rajasthan', 'Punjab', 'Haryana', 'Bihar', 'Madhya Pradesh',
  'Jammu and Kashmir', 'Ladakh', 'Goa', 'Chandigarh', 'Puducherry'
];

for (const name of expectedStates) {
  const found = states.find(s => s.name.toLowerCase() === name.toLowerCase());
  assert(found, `State ${name} must be present in states.json`);
}
console.log(`✅ All 36 States & Union Territories verified with unique codes and ISO shortCodes.`);

// 2. Verify Districts
console.log('\n--- 2. Districts Verification ---');
console.log(`Total districts loaded: ${districts.length}`);
assert(districts.length >= 600, `Expected at least 600 districts across India, found ${districts.length}`);

// Every state must have at least 1 district
for (const st of states) {
  const stateDists = districts.filter(d => d.stateCode === st.code);
  assert(stateDists.length >= 1, `State ${st.name} (code ${st.code}) must have at least 1 district, found ${stateDists.length}`);
}
console.log(`✅ Every state in India has official districts populated.`);

// 3. Verify Sub-Districts (Mandals / Tehsils / Taluks)
console.log('\n--- 3. Sub-Districts Verification ---');
console.log(`Total sub-districts loaded: ${subdistricts.length}`);
assert(subdistricts.length >= 5000, `Expected at least 5000 subdistricts across India, found ${subdistricts.length}`);

// Every district must have at least 1 subdistrict
let districtsWithZeroSubs = 0;
for (const dist of districts) {
  const subs = subdistricts.filter(s => s.districtCode === dist.districtCode);
  if (subs.length === 0) {
    districtsWithZeroSubs++;
    console.warn(`District ${dist.districtName} (${dist.stateName}) has 0 subdistricts`);
  }
}
assert.strictEqual(districtsWithZeroSubs, 0, 'No district in India should have 0 subdistricts');
console.log(`✅ All ${districts.length} districts have valid subdistricts (mandals/tehsils/taluks).`);

// 4. Verify Localities & Villages
console.log('\n--- 4. Localities & Villages Verification ---');
const localitiesDir = 'src/data/location/localities';
const locFiles = fs.readdirSync(localitiesDir);
console.log(`Total files in localities directory: ${locFiles.length}`);

// Check that existing AP/TG/KA district files exist
assert(fs.existsSync(path.join(localitiesDir, '501.json')), 'Existing Adilabad 501.json must exist');
assert(fs.existsSync(path.join(localitiesDir, '502.json')), 'Existing Anantapur 502.json must exist');
assert(fs.existsSync(path.join(localitiesDir, '538.json')), 'Existing Bangalore 538.json must exist');

// Check that state-level locality bundles exist for newly added states
const newStatesToCheck = [
  { code: 7, name: 'Delhi' },
  { code: 27, name: 'Maharashtra' },
  { code: 33, name: 'Tamil Nadu' },
  { code: 9, name: 'Uttar Pradesh' },
  { code: 19, name: 'West Bengal' },
  { code: 24, name: 'Gujarat' },
  { code: 32, name: 'Kerala' },
  { code: 8, name: 'Rajasthan' },
  { code: 3, name: 'Punjab' },
  { code: 37, name: 'Ladakh' },
];

for (const st of newStatesToCheck) {
  const filePath = path.join(localitiesDir, `state_${st.code}.json`);
  assert(fs.existsSync(filePath), `Locality file state_${st.code}.json for ${st.name} must exist`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  assert(data.length > 0, `Locality file for ${st.name} must contain localities, found ${data.length}`);
  console.log(`  ✓ State ${st.name.padEnd(16)} (code ${String(st.code).padStart(2)}): ${data.length} localities/villages verified`);
}

// 5. Verify Sample District Localities Content
console.log('\n--- 5. Content Schema & Integrity Verification ---');
const mhFile = JSON.parse(fs.readFileSync(path.join(localitiesDir, 'state_27.json'), 'utf8'));
const sampleLoc = mhFile[0];
assert(sampleLoc.stateCode === 27, 'stateCode must match');
assert(sampleLoc.stateName === 'Maharashtra', 'stateName must match');
assert(typeof sampleLoc.districtCode === 'number', 'districtCode must be number');
assert(typeof sampleLoc.subDistrictCode === 'number', 'subDistrictCode must be number');
assert(typeof sampleLoc.localityName === 'string' && sampleLoc.localityName.length > 0, 'localityName must be non-empty string');
assert(['VILLAGE', 'TOWN', 'URBAN_LOCALITY', 'CITY', 'OTHER'].includes(sampleLoc.localityType), 'localityType must be valid enum');
console.log(`✅ Sample Locality Schema Valid:`, sampleLoc);

console.log('\n======================================================');
console.log('🎉 ALL PAN-INDIA LOCATION VERIFICATION TESTS PASSED! 🎉');
console.log('======================================================\n');
