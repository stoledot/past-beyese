
const ITERATIONS = 100_000;
const KEY_LENGTH = 256;

function toBase64(bytes: Uint8Array): string {
  let binary = '';

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value);

  return Uint8Array.from(
    binary,
    char => char.charCodeAt(0)
  );
}


async function deriveHash(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<Uint8Array> {
  const passwordBytes = new TextEncoder().encode(password);

  const passwordBuffer = new ArrayBuffer(passwordBytes.byteLength);
  new Uint8Array(passwordBuffer).set(passwordBytes);

  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);

  const key = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations,
      hash: 'SHA-256'
    },
    key,
    KEY_LENGTH
  );

  return new Uint8Array(bits);
}



export async function hashPassword(
  password: string
): Promise<string> {
  try {
    if (password.length < 12) {
      throw new Error(
        'La contraseña debe tener al menos 12 caracteres'
      );   
    }

    const salt = crypto.getRandomValues(
      new Uint8Array(16)
    );

    const hash = await deriveHash(
      password,
      salt,
      ITERATIONS
    );

    return [
      'pbkdf2',
      'sha256',
      ITERATIONS,
      toBase64(salt),
      toBase64(hash)
    ].join('$');
  } catch {
    throw new Error('Error al procesar la contraseña');
  }

  
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  try {
    const parts = storedHash.split('$');

    if (
      parts.length !== 5 ||
      parts[0] !== 'pbkdf2' ||
      parts[1] !== 'sha256'
    ) {
      return false;
    }

    const iterations = Number(parts[2]);

    if (
      !Number.isSafeInteger(iterations) ||
      iterations !== ITERATIONS
    ) {
      return false;
    }

    const salt = fromBase64(parts[3]);
    const expected = fromBase64(parts[4]);

    if (salt.length !== 16 || expected.length !== 32) {
      return false;
    }

    const actual = await deriveHash(
      password,
      salt,
      iterations
    );

    return constantTimeEqual(
      actual,
      expected
    );
  } catch {
    return false;
  }
}

function constantTimeEqual(
  a: Uint8Array,
  b: Uint8Array
): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a[i] ^ b[i];
  }

  return difference === 0;
}