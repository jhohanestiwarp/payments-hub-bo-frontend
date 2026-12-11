import { Injectable } from '@angular/core';
import { box, randomBytes } from 'tweetnacl';
import { decodeBase64, decodeUTF8, encodeBase64, encodeUTF8 } from 'tweetnacl-util';
import { AppConfigService } from '../auth/services/config/config.service';
import { IEnvironment } from '../core/interfaces';

@Injectable({ providedIn: 'root' })
export class TweetNaclHelper {
  constructor(private config: AppConfigService<IEnvironment>) {}

  newNonce = () => randomBytes(box.nonceLength);
  public generateKeyPair() {
    const keyPair = box.keyPair();
    return keyPair;
  }
  public binArrayToJson = function (obj: any) {
    let arr = [];
    arr = Object.values(obj).map((x) => x);
    return new Uint8Array(arr as any);
  };
  public encrypt(json: any) {
    const publicKeyBase64 = this.config.getConfigChildValue('tweetnacl', 'publicKey');
    const secretKeyBase64 = this.config.getConfigChildValue('tweetnacl', 'privateKey');
    if (!publicKeyBase64 || !secretKeyBase64) {
      throw new Error('Falta la clave p\u00FAblica o privada de tweetnacl en la configuraci\u00F3n');
    }
    const publicKey = decodeBase64(publicKeyBase64);
    const secretKey = decodeBase64(secretKeyBase64);
    const shared = this.sharedFromPair(publicKey, secretKey);

    return this._encrypt(shared, json);
  }
  private _encrypt = (secretOrSharedKey: Uint8Array, json: any, key?: Uint8Array) => {
    const nonce = this.newNonce();
    const messageUint8 = decodeUTF8(JSON.stringify(json));
    const encrypted = key
      ? box(messageUint8, nonce, key, secretOrSharedKey)
      : box.after(messageUint8, nonce, secretOrSharedKey);
    const fullMessage = new Uint8Array(nonce.length + encrypted.length);
    fullMessage.set(nonce);
    fullMessage.set(encrypted, nonce.length);
    const base64FullMessage = encodeBase64(fullMessage);
    return base64FullMessage;
  };
  public decrypt(message: string) {
    const publicKeyBase64 = this.config.getConfigChildValue('tweetnacl', 'publicKey');
    const secretKeyBase64 = this.config.getConfigChildValue('tweetnacl', 'privateKey');
    if (!publicKeyBase64 || !secretKeyBase64) {
      throw new Error('Falta la clave p\u00FAblica o privada de tweetnacl en la configuraci\u00F3n');
    }
    const publicKey = decodeBase64(publicKeyBase64);
    const secretKey = decodeBase64(secretKeyBase64);

    const shared = this.sharedFromPair(publicKey, secretKey);
    return this._decrypt(shared, message);
  }
  private _decrypt = (secretOrSharedKey: Uint8Array, messageWithNonce: string, key?: Uint8Array) => {
    const messageWithNonceAsUint8Array = decodeBase64(messageWithNonce);

    const nonce = messageWithNonceAsUint8Array.slice(0, box.nonceLength);
    const message = messageWithNonceAsUint8Array.slice(box.nonceLength, messageWithNonce.length);
    const decrypted = key
      ? box.open(message, nonce, key, secretOrSharedKey)
      : box.open.after(message, nonce, secretOrSharedKey);
    if (!decrypted) {
      return null;
    }
    const base64DecryptedMessage = encodeUTF8(decrypted);
    return JSON.parse(base64DecryptedMessage);
  };
  public sharedFromPair(secretOrSharedKey: Uint8Array, key?: Uint8Array) {
    return box.before(secretOrSharedKey, key as any);
  }
}
// export default new TweetNaclHelper();
