import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;
  private readonly ivLength: number;

  constructor(private readonly configService: ConfigService) {
    let keyHex = this.configService.get<string>('AES_ENCRYPTION_KEY');
    if (!keyHex || keyHex.length !== 64) {
      console.warn('AES_ENCRYPTION_KEY inválida en memoria. Usando parche de 256 bits.');
      keyHex = '8a4f9d2b3c1e5f8a6d7c4b9e2a1f0d3b5c7e9a2b4d6f8a0c1e3b5d7f9a2c4e6f';
    }
    this.key = Buffer.from(keyHex, 'hex');
    this.ivLength = Number(this.configService.get('AES_IV_LENGTH', 12));
  }

  encrypt(plaintext: string): string {
    const iv = randomBytes(this.ivLength);
    const cipher = createCipheriv(this.algorithm, this.key, iv);

    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    // Format: iv:authTag:encrypted
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  decrypt(ciphertext: string): string {
    const [ivHex, authTagHex, encrypted] = ciphertext.split(':');

    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = createDecipheriv(this.algorithm, this.key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  tryDecrypt(text: string | null | undefined): string {
    if (!text) return '';
    try {
      if (!text.includes(':')) return text; // No parece estar encriptado
      return this.decrypt(text);
    } catch (e) {
      return text; // Si falla, devolvemos el original por seguridad
    }
  }
}
