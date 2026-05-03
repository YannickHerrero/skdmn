// Reexport the native module. On web, it will be resolved to SkdmnNativeModule.web.ts
// and on native platforms to SkdmnNativeModule.ts
export { default } from './src/SkdmnNativeModule';
export { default as SkdmnNativeView } from './src/SkdmnNativeView';
export * from  './src/SkdmnNative.types';
