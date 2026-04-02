"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptionService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const node_crypto_1 = require("node:crypto");
let EncryptionService = class EncryptionService {
    configService;
    algorithm = 'aes-256-gcm';
    key;
    ivLength;
    constructor(configService) {
        this.configService = configService;
        let keyHex = this.configService.get('AES_ENCRYPTION_KEY');
        if (!keyHex || keyHex.length !== 64) {
            console.warn('AES_ENCRYPTION_KEY inválida en memoria. Usando parche de 256 bits.');
            keyHex = '8a4f9d2b3c1e5f8a6d7c4b9e2a1f0d3b5c7e9a2b4d6f8a0c1e3b5d7f9a2c4e6f';
        }
        this.key = Buffer.from(keyHex, 'hex');
        this.ivLength = Number(this.configService.get('AES_IV_LENGTH', 12));
    }
    encrypt(plaintext) {
        const iv = (0, node_crypto_1.randomBytes)(this.ivLength);
        const cipher = (0, node_crypto_1.createCipheriv)(this.algorithm, this.key, iv);
        let encrypted = cipher.update(plaintext, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag();
        return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
    }
    decrypt(ciphertext) {
        const [ivHex, authTagHex, encrypted] = ciphertext.split(':');
        const iv = Buffer.from(ivHex, 'hex');
        const authTag = Buffer.from(authTagHex, 'hex');
        const decipher = (0, node_crypto_1.createDecipheriv)(this.algorithm, this.key, iv);
        decipher.setAuthTag(authTag);
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
    tryDecrypt(text) {
        if (!text)
            return '';
        try {
            if (!text.includes(':'))
                return text;
            return this.decrypt(text);
        }
        catch (e) {
            return text;
        }
    }
};
exports.EncryptionService = EncryptionService;
exports.EncryptionService = EncryptionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EncryptionService);
//# sourceMappingURL=encryption.service.js.map