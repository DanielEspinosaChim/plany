import Head from 'expo-router/head';

import { Landing } from '@/features/landing/Landing.web';

export default function HomeWeb() {
  return (
    <>
      <Head>
        <title>Plany — Celebraciones en cenotes y haciendas de Yucatán</title>
        <meta
          name="description"
          content="Pedidas de mano, despedidas y cumpleaños en cenotes, haciendas y hoteles con vista en Yucatán."
        />
      </Head>
      <Landing />
    </>
  );
}
