import assert from 'node:assert/strict';
import { maskPhoneNumber, maskEmail, maskAdoptionAgentName, maskAdoptionPublicPhone } from '../src/utils/privacyUtils.ts';
import { generateAdoptionWhatsAppMessage, getRevealedAdoptionPhone } from '../src/utils/adoptionCardHelper.ts';

console.log('🧪 Starting Adoption Privacy, Contact Masking & Authorized Location Verification Tests...\n');

// Mock sample adoption pet with raw personal info
const sampleAdoptionPet = {
  id: 'ADOPT-TEST-999',
  petName: 'Rocky',
  breed: 'Indie / Desi Dog',
  gender: 'Male',
  age: '1 year',
  size: 'Medium (10-25kg)',
  photo: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
  description: 'Friendly rescue puppy looking for a permanent loving home.',
  vaccinated: true,
  dewormed: true,
  spayedOrNeutered: false,
  state: 'Maharashtra',
  district: 'Pune',
  mandal: 'Haveli',
  village: 'Khadakwasla',
  city: 'Khadakwasla',
  pinCode: '411024',
  contactName: 'Ramesh Kulkarni',
  contactPhone: '+91 9876543210',
  contactEmail: 'ramesh.kulkarni@example.com',
  rawContactPhone: '9876543210',
  rawContactEmail: 'ramesh.kulkarni@example.com',
  status: 'AVAILABLE',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// --- Test 1: Phone & Email Masking Utils ---
console.log('Test 1: Verifying Privacy Masking Helpers...');
assert.equal(maskPhoneNumber('9876543210'), '+91 98••••••10');
assert.equal(maskEmail('ramesh.kulkarni@example.com'), 'r•••i@example.com');
assert.equal(maskAdoptionAgentName('Ramesh Kulkarni'), 'R••••• K•••••');
assert.equal(maskAdoptionAgentName('Pet Caretaker'), 'Authorized Adoption Coordinator');
assert.equal(maskAdoptionAgentName(''), 'Authorized Adoption Coordinator');
assert.ok(maskAdoptionPublicPhone('9876543210').includes('•••••'));
console.log('✓ Privacy masking helpers verified successfully.');

// --- Test 2: getRevealedAdoptionPhone never leaks unmasked number ---
console.log('\nTest 2: Verifying getRevealedAdoptionPhone protects phone numbers...');
const revealed = getRevealedAdoptionPhone(sampleAdoptionPet);
console.log('Revealed phone output:', revealed);
assert.ok(!revealed.includes('9876543210'), 'Raw phone number must NOT be revealed in public adoption details');
assert.ok(revealed.includes('•') || revealed.includes('Protected'), 'Phone must be masked or protected');
console.log('✓ getRevealedAdoptionPhone successfully masks contact number.');

// --- Test 3: WhatsApp Broadcast Message Verification ---
console.log('\nTest 3: Verifying WhatsApp Share Message...');
const { message, whatsappUrl } = generateAdoptionWhatsAppMessage(sampleAdoptionPet);
console.log('Generated WhatsApp Message:\n-------------------------\n' + message + '\n-------------------------');

// Check that personal phone and email are NOT in the message
assert.ok(!message.includes('9876543210'), 'WhatsApp message must NOT contain rescuer phone number');
assert.ok(!message.includes('ramesh.kulkarni'), 'WhatsApp message must NOT contain rescuer email');

// Check that the authorized location IS in the message
assert.ok(message.includes('Maharashtra'), 'WhatsApp message must contain State');
assert.ok(message.includes('Pune'), 'WhatsApp message must contain District');
assert.ok(message.includes('Haveli') || message.includes('Khadakwasla'), 'WhatsApp message must contain Mandal/Village');
assert.ok(message.includes('Authorized Adoption Location'), 'WhatsApp message must state Authorized Adoption Location');
assert.ok(message.includes('In-Person') || message.includes('in-person'), 'WhatsApp message must mention in-person adoption policy');
console.log('✓ WhatsApp adoption announcement contains authorized location and zero personal contact leaks.');

console.log('\n======================================================');
console.log('🎉 ALL ADOPTION PRIVACY & LOCATION TESTS PASSED! 🎉');
console.log('======================================================\n');
