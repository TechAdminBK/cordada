// Lo único de Sentry que usa el sitio. Se carga con import() desde main.tsx, aparte del paquete
// principal; importar solo `init` deja afuera el resto de la librería.
export { init } from '@sentry/browser';
