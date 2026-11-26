// La build react-native de firebase/auth exporta getReactNativePersistence,
// pero los tipos públicos (web) no lo declaran.
import 'firebase/auth';

declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: unknown): Persistence;
}
