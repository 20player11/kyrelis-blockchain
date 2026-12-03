import test from 'node:test';
import assert from 'node:assert/strict';
import {applyScannedQr, updateReceiveQr} from './payment-qr.js';

const decode = address => {
  if (address !== 'kyr1new') throw new Error('Bad address');
  return {prefix: 'kyr', data: new Uint8Array(20)};
};

test('address-only QR clears previous amount; payment request sets a new one', () => {
  const recipient = {value: 'kyr1old'}, amount = {value: '51.25'};
  applyScannedQr('kyr1new', 'kyrelis-2', decode, recipient, amount);
  assert.deepEqual([recipient.value, amount.value], ['kyr1new', '']);
  applyScannedQr('kyrelis:kyr1new?chain=kyrelis-2&amount=0.000001', 'kyrelis-2', decode, recipient, amount);
  assert.equal(amount.value, '0.000001');
});

test('wrong network, non-positive amount, and malformed address leave existing form intact', () => {
  const recipient = {value: 'kyr1old'}, amount = {value: '51.25'};
  for (const raw of [
    'kyrelis:kyr1new?chain=kyrelis-1&amount=1',
    'kyrelis:kyr1new?chain=kyrelis-2&amount=0.000000',
    'kyrelis:kyr1new?chain=kyrelis-2&amount=1.0000001',
    'kyr1bad',
  ]) {
    assert.throws(() => applyScannedQr(raw, 'kyrelis-2', decode, recipient, amount));
    assert.deepEqual([recipient.value, amount.value], ['kyr1old', '51.25']);
  }
});

test('late receive QR callbacks cannot reveal old amount or override validation', () => {
  class ImageStub {
    isConnected = true;
    cloneNode() { return new ImageStub(); }
    removeAttribute(key) { delete this[key]; }
    replaceWith(img) { this.isConnected = false; current = img; }
  }
  let current = new ImageStub();
  const feedback = {textContent: ''};

  updateReceiveQr(current, feedback, 'kyr1new', '1,25');
  const stale = current;
  assert.equal(new URL(stale.src, 'https://test.invalid').searchParams.get('amount'), '1.25');
  updateReceiveQr(current, feedback, 'kyr1new', '0');
  stale.onload();
  stale.onerror();
  assert.equal(stale.hidden, true);
  assert.equal(current.hidden, true);
  assert.equal(current.src, undefined);
  assert.match(feedback.textContent, /kladnou částku/);

  updateReceiveQr(current, feedback, 'kyr1new', '2');
  current.onload();
  assert.equal(current.hidden, false);
  assert.equal(feedback.textContent, '');
});
