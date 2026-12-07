import puppeteer from 'puppeteer-core';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

async function testBrowserPanIndia() {
  console.log('🚀 Launching Browser Pan-India Location Dropdown Verification...');
  const userDataDir = mkdtempSync(join(tmpdir(), 'puppeteer-pan-india-'));
  const executablePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (process.platform === 'darwin'
      ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
      : '/usr/bin/google-chrome-stable');

  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    userDataDir,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true });

  await page.evaluateOnNewDocument(() => {
    sessionStorage.setItem('findlostpuppy_launch_seen', 'true');
    localStorage.setItem('findlostpuppy_active_user', JSON.stringify({ id: 'test-pan-1', name: 'Tester', email: 'test@example.com' }));
    localStorage.setItem('findlostpuppy_consent_v1', JSON.stringify({
      consentVersion: '1.1', termsVersion: '1.1', privacyVersion: '1.1', disclaimerVersion: '1.0', guidelinesVersion: '1.0',
      agreedAt: new Date().toISOString(), appVersion: '0.1.0',
      acceptedForms: { terms: true, privacy: true, disclaimer: true, guidelines: true, declaration: true },
      consentMethod: 'master_declaration',
      userId: 'test-pan-1'
    }));
    localStorage.setItem('findlostpuppy_profiles_v1', JSON.stringify([{
      id: 'owner-test-pan-1', userId: 'test-pan-1', fullName: 'Tester', phone: '9876543210', email: 'test@example.com',
      state: '', district: '', mandalOrMunicipality: '', city: '', updatedAt: new Date().toISOString(),
    }]));
  });

  await page.goto('http://127.0.0.1:5173/location', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.evaluate(() => {
    const splash = document.querySelector('.launch-overlay-backdrop');
    if (splash) splash.remove();
  });
  await new Promise(r => setTimeout(r, 1000));

  // --- Test 1: Check State Selector contains all 36 States/UTs ---
  console.log('\n--- Test 1: Opening State Modal ---');
  await page.click('.loc-gsq-state');
  await new Promise(r => setTimeout(r, 400));

  const stateModalTitle = await page.$eval('.pet-selector-title', el => el.textContent.trim());
  console.log(`State modal opened: "${stateModalTitle}"`);

  const stateItems = await page.$$eval('.pet-selector-item-label', els => els.map(e => e.textContent.trim()));
  console.log(`Total states shown in modal: ${stateItems.length}`);
  if (stateItems.length < 36) {
    throw new Error(`Expected at least 36 states, got ${stateItems.length}`);
  }

  // Pick "Maharashtra"
  console.log('\n--- Test 2: Selecting Maharashtra ---');
  const mhBtn = await page.evaluateHandle(() => {
    const btns = Array.from(document.querySelectorAll('.pet-selector-item'));
    return btns.find(b => b.textContent.includes('Maharashtra'));
  });
  if (!mhBtn.asElement()) throw new Error('Maharashtra not found in state list');
  await mhBtn.asElement().click();
  await new Promise(r => setTimeout(r, 300));
  await page.click('.pet-selector-close');
  await new Promise(r => setTimeout(r, 300));

  const selectedState = await page.$eval('.loc-gsq-state .loc-gsq-value', el => el.textContent.trim());
  console.log(`Selected state in UI: "${selectedState}"`);

  // --- Test 3: Check District Selector for Maharashtra ---
  console.log('\n--- Test 3: Opening District Modal for Maharashtra ---');
  await page.click('.loc-gsq-district');
  await new Promise(r => setTimeout(r, 400));

  const mhDistricts = await page.$$eval('.pet-selector-item-label', els => els.map(e => e.textContent.trim()));
  console.log(`Total districts in Maharashtra: ${mhDistricts.length}`);
  console.log(`Sample districts: ${mhDistricts.slice(0, 5).join(', ')}`);
  if (!mhDistricts.includes('Pune')) throw new Error('Pune not found in Maharashtra districts');

  // Pick "Pune"
  const puneBtn = await page.evaluateHandle(() => {
    const btns = Array.from(document.querySelectorAll('.pet-selector-item'));
    return btns.find(b => b.textContent.includes('Pune'));
  });
  await puneBtn.asElement().click();
  await new Promise(r => setTimeout(r, 300));
  await page.click('.pet-selector-close');
  await new Promise(r => setTimeout(r, 300));

  const selectedDist = await page.$eval('.loc-gsq-district .loc-gsq-value', el => el.textContent.trim());
  console.log(`Selected district in UI: "${selectedDist}"`);

  // --- Test 4: Check Sub-District (Taluk) Selector for Pune ---
  console.log('\n--- Test 4: Opening Sub-District Modal for Pune ---');
  const subDistrictButtonLabel = await page.$eval('.loc-gsq-mandal .loc-gsq-label', el => el.textContent.trim());
  console.log(`Dynamic sub-district square label: "${subDistrictButtonLabel}" (Expected: Taluk)`);
  if (subDistrictButtonLabel !== 'Taluk') throw new Error(`Expected Taluk label for Maharashtra, got ${subDistrictButtonLabel}`);

  await page.click('.loc-gsq-mandal');
  await new Promise(r => setTimeout(r, 400));

  const puneTaluks = await page.$$eval('.pet-selector-item-label', els => els.map(e => e.textContent.trim()));
  console.log(`Total taluks in Pune: ${puneTaluks.length}`);
  console.log(`Taluks: ${puneTaluks.slice(0, 5).join(', ')}`);

  // Pick first taluk
  const firstTaluk = puneTaluks[0];
  const talukBtn = await page.evaluateHandle((tName) => {
    const btns = Array.from(document.querySelectorAll('.pet-selector-item'));
    return btns.find(b => b.textContent.includes(tName));
  }, firstTaluk);
  await talukBtn.asElement().click();
  await new Promise(r => setTimeout(r, 300));
  await page.click('.pet-selector-close');
  await new Promise(r => setTimeout(r, 600));

  // --- Test 5: Check Village Selector for Pune Taluk ---
  console.log(`\n--- Test 5: Opening Village / Home Base Modal for Taluk "${firstTaluk}" ---`);
  await page.click('.loc-gsq-home');
  await new Promise(r => setTimeout(r, 600));

  const villages = await page.$$eval('.pet-selector-item-label', els => els.map(e => e.textContent.trim()));
  console.log(`Total villages/localities available: ${villages.length}`);
  console.log(`Sample villages: ${villages.slice(0, 5).join(', ')}`);
  if (villages.length === 0) throw new Error('Villages list should not be empty');

  // Pick first village
  const firstVillage = villages[0];
  const villageBtn = await page.evaluateHandle((vName) => {
    const btns = Array.from(document.querySelectorAll('.pet-selector-item'));
    return btns.find(b => b.textContent.includes(vName));
  }, firstVillage);
  await villageBtn.asElement().click();
  await new Promise(r => setTimeout(r, 400));

  const finalUI = await page.evaluate(() => ({
    state: document.querySelector('.loc-gsq-state .loc-gsq-value')?.textContent?.trim(),
    district: document.querySelector('.loc-gsq-district .loc-gsq-value')?.textContent?.trim(),
    mandal: document.querySelector('.loc-gsq-mandal .loc-gsq-value')?.textContent?.trim(),
    city: document.querySelector('.loc-gsq-home .loc-gsq-value')?.textContent?.trim(),
  }));

  console.log('\nFinal UI State:', finalUI);

  await browser.close();
  console.log('\n======================================================');
  console.log('🎉 BROWSER PAN-INDIA SELECTION VERIFICATION PASSED! 🎉');
  console.log('======================================================\n');
}

testBrowserPanIndia().catch(err => {
  console.error('Browser Pan-India Test Failed:', err);
  process.exit(1);
});
