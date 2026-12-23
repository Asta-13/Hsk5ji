(function(root){
'use strict';
const subtle=root.crypto&&root.crypto.subtle;
function b64(buf){return btoa(String.fromCharCode.apply(null,new Uint8Array(buf)))}
function un64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function createIdentity(){if(!subtle)throw new Error('Secure browser crypto is unavailable');const pair=await subtle.generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);return{privateKey:pair.privateKey,publicKey:await subtle.exportKey('jwk',pair.publicKey)}}
async function encryptFor(publicJwk,value){const pub=await subtle.importKey('jwk',publicJwk,{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);const aes=await subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);const raw=await subtle.exportKey('raw',aes),iv=root.crypto.getRandomValues(new Uint8Array(12)),plain=new TextEncoder().encode(JSON.stringify(value)),cipher=await subtle.encrypt({name:'AES-GCM',iv},aes,plain),wrapped=await subtle.encrypt({name:'RSA-OAEP'},pub,raw);return{iv:b64(iv),key:b64(wrapped),data:b64(cipher)}}
async function decryptWith(privateKey,packet){const raw=await subtle.decrypt({name:'RSA-OAEP'},privateKey,un64(packet.key)),aes=await subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']),plain=await subtle.decrypt({name:'AES-GCM',iv:un64(packet.iv)},aes,un64(packet.data));return JSON.parse(new TextDecoder().decode(plain))}
root.HSKSecureRoom={createIdentity,encryptFor,decryptWith};
})(window);
