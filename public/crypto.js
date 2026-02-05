let sharedKey;

async function generateKeys() {
  return crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    false,
    ["deriveKey"]
  );
}

async function exportKey(key) {
  return crypto.subtle.exportKey("raw", key);
}

async function importKey(raw) {
  return crypto.subtle.importKey(
    "raw",
    raw,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );
}

async function deriveSecret(privateKey, publicKey) {
  sharedKey = await crypto.subtle.deriveKey(
    { name: "ECDH", public: publicKey },
    privateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encrypt(msg) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(msg);

  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    sharedKey,
    data
  );

  return { iv: Array.from(iv), data: Array.from(new Uint8Array(cipher)) };
}

async function decrypt(payload) {
  const iv = new Uint8Array(payload.iv);
  const data = new Uint8Array(payload.data);

  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    sharedKey,
    data
  );

  return new TextDecoder().decode(plain);
}
