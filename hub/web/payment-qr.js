const amountPattern = /^\d{1,8}(\.\d{1,6})?$/;

function isPaymentAmount(amount) {
  return typeof amount === 'string' && amountPattern.test(amount) && Number(amount) > 0;
}

export function applyScannedQr(raw, chain, decodeAddress, recipientInput, amountInput) {
  let address = raw?.trim();
  let amount = '';
  if (address?.startsWith('kyrelis:')) {
    const uri = new URL(address);
    amount = uri.searchParams.get('amount');
    if (uri.searchParams.get('chain') !== chain || !isPaymentAmount(amount)) {
      throw new Error('Neplatná síť nebo částka v QR.');
    }
    address = uri.pathname;
  }
  if (!address) throw new Error('QR neobsahuje adresu.');
  const decoded = decodeAddress(address);
  if (decoded.prefix !== 'kyr' || decoded.data.length !== 20) {
    throw new Error('Neplatná adresa v QR.');
  }

  recipientInput.value = address;
  amountInput.value = amount;
}

export function updateReceiveQr(previous, feedback, address, amountValue) {
  const img = previous.cloneNode(false);
  img.hidden = true;
  img.removeAttribute('src');
  previous.replaceWith(img);
  const amount = amountValue.trim().replace(',', '.');

  if (amount && !isPaymentAmount(amount)) {
    feedback.textContent = 'Zadej kladnou částku s nejvýše šesti desetinnými místy.';
    return;
  }
  feedback.textContent = '';
  img.onload = () => {
    if (img.isConnected) img.hidden = false;
  };
  img.onerror = () => {
    if (img.isConnected) feedback.textContent = 'QR není dostupný. Zkopíruj adresu.';
  };
  img.src = '/api/payment-qr?' + new URLSearchParams({address, amount});
}
