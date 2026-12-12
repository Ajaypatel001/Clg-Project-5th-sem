/**
 * Generates human-readable unique codes for registrations, procurement tokens, and seed orders.
 */

function randomDigits(len = 4) {
  const min = Math.pow(10, len - 1);
  const max = Math.pow(10, len) - 1;
  return Math.floor(min + Math.random() * (max - min + 1));
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  return `ORD-${year}-${randomDigits(5)}`;
}

function generateRegistrationCode() {
  const year = new Date().getFullYear();
  return `REG-${year}-${randomDigits(5)}`;
}

function generateTokenCode(district = 'AGW') {
  const prefix = (district || 'AGW').replace(/[^A-Za-z]/g, '').substring(0, 3).toUpperCase() || 'AGW';
  const year = new Date().getFullYear();
  return `TKN-${prefix}-${year}-${randomDigits(4)}`;
}

function generateFertilizerBookingRef() {
  const year = new Date().getFullYear();
  return `FRT-${year}-${randomDigits(5)}`;
}

function generatePaymentRef() {
  const year = new Date().getFullYear();
  return `PAY-${year}-${randomDigits(5)}`;
}

module.exports = {
  generateOrderNumber,
  generateRegistrationCode,
  generateTokenCode,
  generateFertilizerBookingRef,
  generatePaymentRef
};
