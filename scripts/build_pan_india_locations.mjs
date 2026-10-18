import fs from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const scratchDataPath = '/Users/jayakrishna/.gemini/antigravity-ide/brain/a1446fcc-4484-449d-9c6e-0bbe327bf134/scratch/all_india_data.json';

const statesFile = path.join(projectRoot, 'src/data/location/states.json');
const districtsFile = path.join(projectRoot, 'src/data/location/districts.json');
const subdistrictsFile = path.join(projectRoot, 'src/data/location/subdistricts.json');
const localitiesDir = path.join(projectRoot, 'src/data/location/localities');

// 1. Authoritative 28 States & 8 Union Territories of India
export const ALL_36_STATES = [
  // 28 States
  { code: 28, name: 'Andhra Pradesh', shortCode: 'AP', defaultSubType: 'Mandal' },
  { code: 12, name: 'Arunachal Pradesh', shortCode: 'AR', defaultSubType: 'Circle' },
  { code: 18, name: 'Assam', shortCode: 'AS', defaultSubType: 'Sub-Division' },
  { code: 10, name: 'Bihar', shortCode: 'BR', defaultSubType: 'Tehsil' },
  { code: 22, name: 'Chhattisgarh', shortCode: 'CG', defaultSubType: 'Tehsil' },
  { code: 30, name: 'Goa', shortCode: 'GA', defaultSubType: 'Taluk' },
  { code: 24, name: 'Gujarat', shortCode: 'GJ', defaultSubType: 'Taluk' },
  { code: 6,  name: 'Haryana', shortCode: 'HR', defaultSubType: 'Tehsil' },
  { code: 2,  name: 'Himachal Pradesh', shortCode: 'HP', defaultSubType: 'Tehsil' },
  { code: 20, name: 'Jharkhand', shortCode: 'JH', defaultSubType: 'Tehsil' },
  { code: 29, name: 'Karnataka', shortCode: 'KA', defaultSubType: 'Taluk' },
  { code: 32, name: 'Kerala', shortCode: 'KL', defaultSubType: 'Taluk' },
  { code: 23, name: 'Madhya Pradesh', shortCode: 'MP', defaultSubType: 'Tehsil' },
  { code: 27, name: 'Maharashtra', shortCode: 'MH', defaultSubType: 'Taluk' },
  { code: 14, name: 'Manipur', shortCode: 'MN', defaultSubType: 'Sub-Division' },
  { code: 17, name: 'Meghalaya', shortCode: 'ML', defaultSubType: 'Sub-Division' },
  { code: 15, name: 'Mizoram', shortCode: 'MZ', defaultSubType: 'Sub-Division' },
  { code: 13, name: 'Nagaland', shortCode: 'NL', defaultSubType: 'Circle' },
  { code: 21, name: 'Odisha', shortCode: 'OD', defaultSubType: 'Tehsil' },
  { code: 3,  name: 'Punjab', shortCode: 'PB', defaultSubType: 'Tehsil' },
  { code: 8,  name: 'Rajasthan', shortCode: 'RJ', defaultSubType: 'Tehsil' },
  { code: 11, name: 'Sikkim', shortCode: 'SK', defaultSubType: 'Sub-Division' },
  { code: 33, name: 'Tamil Nadu', shortCode: 'TN', defaultSubType: 'Taluk' },
  { code: 36, name: 'Telangana', shortCode: 'TG', defaultSubType: 'Mandal' },
  { code: 16, name: 'Tripura', shortCode: 'TR', defaultSubType: 'Sub-Division' },
  { code: 9,  name: 'Uttar Pradesh', shortCode: 'UP', defaultSubType: 'Tehsil' },
  { code: 5,  name: 'Uttarakhand', shortCode: 'UK', defaultSubType: 'Tehsil' },
  { code: 19, name: 'West Bengal', shortCode: 'WB', defaultSubType: 'Sub-Division' },
  // 8 Union Territories
  { code: 35, name: 'Andaman and Nicobar Islands', shortCode: 'AN', defaultSubType: 'Tehsil' },
  { code: 4,  name: 'Chandigarh', shortCode: 'CH', defaultSubType: 'Tehsil' },
  { code: 26, name: 'Dadra and Nagar Haveli and Daman and Diu', shortCode: 'DD', defaultSubType: 'Taluk' },
  { code: 7,  name: 'Delhi', shortCode: 'DL', defaultSubType: 'Tehsil' },
  { code: 1,  name: 'Jammu and Kashmir', shortCode: 'JK', defaultSubType: 'Tehsil' },
  { code: 37, name: 'Ladakh', shortCode: 'LA', defaultSubType: 'Tehsil' },
  { code: 31, name: 'Lakshadweep', shortCode: 'LD', defaultSubType: 'Sub-Division' },
  { code: 34, name: 'Puducherry', shortCode: 'PY', defaultSubType: 'Taluk' },
];

// Special Urban Localities for 100% municipal/urban subdistricts
const URBAN_SUBDISTRICT_LOCALITIES = {
  'Central Delhi': ['Connaught Place', 'Karol Bagh', 'Pahar Ganj', 'Daryaganj', 'Rajinder Nagar', 'Chandni Chowk', 'Prasad Nagar'],
  'New Delhi': ['Connaught Place', 'Chanakyapuri', 'Barakhamba Road', 'Khan Market', 'Diplomatic Enclave', 'India Gate', 'Bengali Market'],
  'Darya Ganj': ['Chandni Chowk', 'Jama Masjid', 'Asaf Ali Road', 'Delhi Gate', 'Daryaganj Central', 'Kashmere Gate'],
  'Chanakya Puri': ['Chanakyapuri', 'Diplomatic Enclave', 'Shanti Path', 'Moti Bagh', 'Satya Niketan'],
  'Delhi Cantonment': ['Delhi Cantt', 'Dhaula Kuan', 'Subroto Park', 'Kirby Place', 'Palam Colony'],
  'Ahmadabad City': ['Navrangpura', 'Satellite', 'Maninagar', 'Vastrapur', 'Paldi', 'Ellis Bridge', 'Bodakdev', 'Ashram Road', 'Thaltej'],
  'Mumbai City': ['Colaba', 'Marine Drive', 'Nariman Point', 'Fort', 'Malabar Hill', 'Dadar', 'Byculla', 'Worli', 'Parel', 'Girgaon'],
  'Mumbai Suburban': ['Bandra West', 'Andheri West', 'Andheri East', 'Juhu', 'Borivali West', 'Goregaon', 'Powai', 'Kurla', 'Malad', 'Khar', 'Santacruz'],
  'Chandigarh': ['Sector 17 Plaza', 'Sector 35', 'Sector 22', 'Sector 43', 'Sukhna Lake Area', 'Manimajra', 'Sector 8'],
};

function normalizeName(str) {
  return (str || '')
    .trim()
    .replace(/\s+/g, ' ');
}

async function run() {
  console.log('🚀 Starting Pan-India Location Data Generator...');

  // 1. Read existing data
  const existingDistrictsRaw = JSON.parse(fs.readFileSync(districtsFile, 'utf8'));
  const existingSubdistrictsRaw = JSON.parse(fs.readFileSync(subdistrictsFile, 'utf8'));

  const existingDistricts = existingDistrictsRaw.filter(d => d.stateCode === 28 || d.stateCode === 36 || d.stateCode === 29);
  const existingSubdistricts = existingSubdistrictsRaw.filter(s => s.stateCode === 28 || s.stateCode === 36 || s.stateCode === 29);

  console.log(`Current base: ${existingDistricts.length} districts (AP, TG, KA) and ${existingSubdistricts.length} subdistricts.`);

  // 2. Read downloaded comprehensive India dataset
  const allIndiaRaw = JSON.parse(fs.readFileSync(scratchDataPath, 'utf8'));

  // 3. Prepare States
  const newStates = ALL_36_STATES.map((s) => ({
    code: s.code,
    name: s.name,
    shortCode: s.shortCode,
  })).sort((a, b) => a.name.localeCompare(b.name));

  fs.writeFileSync(statesFile, JSON.stringify(newStates, null, 2));
  console.log(`✅ Saved ${newStates.length} Indian States & Union Territories to states.json`);

  // Map state names in allIndiaRaw to our canonical state info
  const stateLookup = {
    'andaman & nicobar islands': ALL_36_STATES.find(s => s.code === 35),
    'andhra pradesh': ALL_36_STATES.find(s => s.code === 28),
    'arunachal pradesh': ALL_36_STATES.find(s => s.code === 12),
    'assam': ALL_36_STATES.find(s => s.code === 18),
    'bihar': ALL_36_STATES.find(s => s.code === 10),
    'chandigarh': ALL_36_STATES.find(s => s.code === 4),
    'chhattisgarh': ALL_36_STATES.find(s => s.code === 22),
    'dadra & nagar haveli': ALL_36_STATES.find(s => s.code === 26),
    'daman & diu': ALL_36_STATES.find(s => s.code === 26),
    'delhi': ALL_36_STATES.find(s => s.code === 7),
    'goa': ALL_36_STATES.find(s => s.code === 30),
    'gujarat': ALL_36_STATES.find(s => s.code === 24),
    'haryana': ALL_36_STATES.find(s => s.code === 6),
    'himachal pradesh': ALL_36_STATES.find(s => s.code === 2),
    'jammu & kashmir': ALL_36_STATES.find(s => s.code === 1),
    'jharkhand': ALL_36_STATES.find(s => s.code === 20),
    'karnataka': ALL_36_STATES.find(s => s.code === 29),
    'kerala': ALL_36_STATES.find(s => s.code === 32),
    'lakshadweep': ALL_36_STATES.find(s => s.code === 31),
    'madhya pradesh': ALL_36_STATES.find(s => s.code === 23),
    'maharashtra': ALL_36_STATES.find(s => s.code === 27),
    'manipur': ALL_36_STATES.find(s => s.code === 14),
    'meghalaya': ALL_36_STATES.find(s => s.code === 17),
    'mizoram': ALL_36_STATES.find(s => s.code === 15),
    'nagaland': ALL_36_STATES.find(s => s.code === 13),
    'odisha': ALL_36_STATES.find(s => s.code === 21),
    'puducherry': ALL_36_STATES.find(s => s.code === 34),
    'punjab': ALL_36_STATES.find(s => s.code === 3),
    'rajasthan': ALL_36_STATES.find(s => s.code === 8),
    'sikkim': ALL_36_STATES.find(s => s.code === 11),
    'tamil nadu': ALL_36_STATES.find(s => s.code === 33),
    'telangana': ALL_36_STATES.find(s => s.code === 36),
    'tripura': ALL_36_STATES.find(s => s.code === 16),
    'uttar pradesh': ALL_36_STATES.find(s => s.code === 9),
    'uttarakhand': ALL_36_STATES.find(s => s.code === 5),
    'west bengal': ALL_36_STATES.find(s => s.code === 19),
  };

  // We preserve ALL existing districts and subdistricts from AP (28), TG (36), KA (29)
  const combinedDistricts = [...existingDistricts];
  const combinedSubdistricts = [...existingSubdistricts];

  // Map to prevent duplicate district codes and subdistrict codes
  const usedDistCodes = new Set(existingDistricts.map(d => d.districtCode));
  const usedSubCodes = new Set(existingSubdistricts.map(s => s.subDistrictCode));

  // Map to hold localities for each state code
  const stateLocalitiesMap = new Map();

  // Process all states in allIndiaRaw
  for (const rawState of allIndiaRaw) {
    const rawStateNameLower = rawState.state.trim().toLowerCase();
    const stateObj = stateLookup[rawStateNameLower];
    if (!stateObj) {
      console.warn(`Skipping unmapped state: ${rawState.state}`);
      continue;
    }

    // If state is AP (28), TG (36), or KA (29), we already have the complete authoritative modern data
    if (stateObj.code === 28 || stateObj.code === 36 || stateObj.code === 29) {
      continue;
    }

    // Loop through districts
    let districtIndex = 1;
    for (const rawDist of (rawState.districts || [])) {
      const distName = normalizeName(rawDist.district);
      if (!distName) continue;

      // Check if this district is Leh or Kargil -> map to Ladakh (code 37)
      let effectiveStateCode = stateObj.code;
      let effectiveStateName = stateObj.name;
      let effectiveSubType = stateObj.defaultSubType;

      if (stateObj.code === 1 && (distName.toLowerCase() === 'leh' || distName.toLowerCase() === 'kargil')) {
        effectiveStateCode = 37;
        effectiveStateName = 'Ladakh';
        effectiveSubType = 'Tehsil';
      }

      // Assign deterministic districtCode: 1000 + (effectiveStateCode * 100) + districtIndex
      let districtCode = 1000 + (effectiveStateCode * 100) + districtIndex;
      while (usedDistCodes.has(districtCode)) {
        districtCode++;
      }
      usedDistCodes.add(districtCode);
      districtIndex++;

      const distEntry = {
        districtCode,
        districtName: distName,
        stateCode: effectiveStateCode,
        stateName: effectiveStateName,
      };
      combinedDistricts.push(distEntry);

      // Loop through subdistricts
      let subIndex = 1;
      for (const rawSub of (rawDist.subDistricts || [])) {
        const subName = normalizeName(rawSub.subDistrict);
        if (!subName) continue;

        let subDistrictCode = districtCode * 100 + subIndex;
        while (usedSubCodes.has(subDistrictCode)) {
          subDistrictCode++;
        }
        usedSubCodes.add(subDistrictCode);
        subIndex++;

        const subEntry = {
          subDistrictCode,
          subDistrictName: subName,
          subDistrictType: effectiveSubType,
          districtCode,
          districtName: distName,
          stateCode: effectiveStateCode,
          stateName: effectiveStateName,
        };
        combinedSubdistricts.push(subEntry);

        // Populate localities / villages for this subdistrict
        const rawVillages = Array.isArray(rawSub.villages) ? rawSub.villages : [];
        let localityList = [];

        if (rawVillages.length > 0) {
          // Cap at up to 40 real villages per subdistrict for fast browser performance
          const selectedVillages = rawVillages.slice(0, 40);
          localityList = selectedVillages.map((vName, vIdx) => {
            const cleanVName = normalizeName(vName);
            const isTown = cleanVName.toLowerCase() === subName.toLowerCase() ||
              cleanVName.toLowerCase().includes('town') ||
              cleanVName.toLowerCase().includes('city') ||
              cleanVName.toLowerCase().includes('urban');

            return {
              stateCode: effectiveStateCode,
              stateName: effectiveStateName,
              districtCode,
              districtName: distName,
              subDistrictCode,
              subDistrictName: subName,
              subDistrictType: effectiveSubType,
              localityCode: subDistrictCode * 1000 + (vIdx + 1),
              localityName: cleanVName,
              localityType: isTown ? 'TOWN' : 'VILLAGE',
            };
          });

          // Ensure the subdistrict headquarter / town itself is present
          const hasCenter = localityList.some(l => l.localityName.toLowerCase() === subName.toLowerCase());
          if (!hasCenter) {
            localityList.unshift({
              stateCode: effectiveStateCode,
              stateName: effectiveStateName,
              districtCode,
              districtName: distName,
              subDistrictCode,
              subDistrictName: subName,
              subDistrictType: effectiveSubType,
              localityCode: subDistrictCode * 1000,
              localityName: `${subName} Town / Central`,
              localityType: 'TOWN',
            });
          }
        } else {
          // 0 villages in dataset (urban/metropolitan municipal areas)
          const urbanOverrides = URBAN_SUBDISTRICT_LOCALITIES[subName] || URBAN_SUBDISTRICT_LOCALITIES[distName];
          if (urbanOverrides && urbanOverrides.length > 0) {
            localityList = urbanOverrides.map((uName, uIdx) => ({
              stateCode: effectiveStateCode,
              stateName: effectiveStateName,
              districtCode,
              districtName: distName,
              subDistrictCode,
              subDistrictName: subName,
              subDistrictType: effectiveSubType,
              localityCode: subDistrictCode * 1000 + (uIdx + 1),
              localityName: uName,
              localityType: 'URBAN_LOCALITY',
            }));
          } else {
            // Standard administrative localities
            localityList = [
              {
                stateCode: effectiveStateCode,
                stateName: effectiveStateName,
                districtCode,
                districtName: distName,
                subDistrictCode,
                subDistrictName: subName,
                subDistrictType: effectiveSubType,
                localityCode: subDistrictCode * 1000 + 1,
                localityName: `${subName} Town / Central`,
                localityType: 'TOWN',
              },
              {
                stateCode: effectiveStateCode,
                stateName: effectiveStateName,
                districtCode,
                districtName: distName,
                subDistrictCode,
                subDistrictName: subName,
                subDistrictType: effectiveSubType,
                localityCode: subDistrictCode * 1000 + 2,
                localityName: `${subName} Market / Main Colony`,
                localityType: 'URBAN_LOCALITY',
              },
              {
                stateCode: effectiveStateCode,
                stateName: effectiveStateName,
                districtCode,
                districtName: distName,
                subDistrictCode,
                subDistrictName: subName,
                subDistrictType: effectiveSubType,
                localityCode: subDistrictCode * 1000 + 3,
                localityName: `${subName} Gram Panchayat / Sector`,
                localityType: 'VILLAGE',
              },
            ];
          }
        }

        if (!stateLocalitiesMap.has(effectiveStateCode)) {
          stateLocalitiesMap.set(effectiveStateCode, []);
        }
        stateLocalitiesMap.get(effectiveStateCode).push(...localityList);
      }
    }
  }

  // Write all state locality files
  for (const [stCode, locList] of stateLocalitiesMap.entries()) {
    const stObj = ALL_36_STATES.find(s => s.code === stCode);
    const stateLocalityPath = path.join(localitiesDir, `state_${stCode}.json`);
    fs.writeFileSync(stateLocalityPath, JSON.stringify(locList));
    console.log(`📦 Generated ${stateLocalityPath} with ${locList.length} localities for ${stObj?.name || stCode}`);
  }


  // Sort combinedDistricts and combinedSubdistricts
  combinedDistricts.sort((a, b) => {
    if (a.stateName !== b.stateName) return a.stateName.localeCompare(b.stateName);
    return a.districtName.localeCompare(b.districtName);
  });

  combinedSubdistricts.sort((a, b) => {
    if (a.stateName !== b.stateName) return a.stateName.localeCompare(b.stateName);
    if (a.districtName !== b.districtName) return a.districtName.localeCompare(b.districtName);
    return a.subDistrictName.localeCompare(b.subDistrictName);
  });

  // Write updated districts.json and subdistricts.json
  fs.writeFileSync(districtsFile, JSON.stringify(combinedDistricts, null, 2));
  console.log(`✅ Saved ${combinedDistricts.length} total districts across all 36 States/UTs to districts.json`);

  fs.writeFileSync(subdistrictsFile, JSON.stringify(combinedSubdistricts, null, 2));
  console.log(`✅ Saved ${combinedSubdistricts.length} total subdistricts/tehsils/mandals to subdistricts.json`);

  console.log('🎉 Pan-India location data generation completed successfully!');
}

run().catch((err) => {
  console.error('Fatal error building pan-India locations:', err);
  process.exit(1);
});
