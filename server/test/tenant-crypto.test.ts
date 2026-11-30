import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { decryptTenantJson, encryptTenantJson, tenantBlindIndex } from '../src/tenant-crypto.js';

const previousKey = process.env.TENANT_DATA_MASTER_KEY;

before(() => {
  process.env.TENANT_DATA_MASTER_KEY = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
});

after(() => {
  if (previousKey === undefined) delete process.env.TENANT_DATA_MASTER_KEY;
  else process.env.TENANT_DATA_MASTER_KEY = previousKey;
});

describe('cifrado de datos por empresa', () => {
  test('cifra, autentica y recupera el contenido original', () => {
    const original = { nombre: 'Cliente privado', telefono: '8095550000', correo: 'privado@test.invalid' };
    const encrypted = encryptTenantJson(17, 'cliente', original);

    assert.match(encrypted, /^pymex:v1:17:cliente:/);
    assert.equal(encrypted.includes(original.nombre), false);
    assert.deepEqual(decryptTenantJson(encrypted), original);

    const tampered = `${encrypted.slice(0, -1)}${encrypted.endsWith('A') ? 'B' : 'A'}`;
    assert.throws(() => decryptTenantJson(tampered));
  });

  test('separa los índices ciegos de empresas distintas', () => {
    const value = '131123456';
    assert.notEqual(
      tenantBlindIndex(17, 'cliente:rnc', value),
      tenantBlindIndex(18, 'cliente:rnc', value)
    );
    assert.equal(
      tenantBlindIndex(17, 'cliente:rnc', value),
      tenantBlindIndex(17, 'cliente:rnc', ` ${value} `)
    );
  });
});
