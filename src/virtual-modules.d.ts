declare module 'virtual:sealed-pass' {
  const sealed: import('./infrastructure/PassCipher').SealedPass;
  export default sealed;
}
