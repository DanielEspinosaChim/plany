/** Inicio en móvil nativo: landing con el lenguaje visual de la web (sin video-scroll). La web usa index.web.tsx. */
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/AuthProvider';
import { listVenues } from '@/features/catalog/repo';
import type { Venue } from '@/features/catalog/types';
import { useAsync } from '@/features/catalog/useAsync';
import { featuredVenues, homeCtas } from '@/features/home/homeContent';
import { Closing, Events, FeaturedVenues, Hero, HowItWorks } from '@/features/home/HomeSections';
import { HOW_IT_WORKS, landingExperiences } from '@/features/landing/landingContent';
import { initFirebase } from '@/lib/firebase';
import { colors, ui } from '@/theme/tokens';

export default function Home() {
  const { user, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const venues = useAsync(() => listVenues(initFirebase().db), []);
  const featured = venues.status === 'ok' ? { status: 'ok' as const, data: featuredVenues(venues.data) } : venues;
  const ctas = homeCtas({ signedIn: !!user, role: profile?.role ?? null });

  const openVenue = (v: Venue) => router.push({ pathname: '/plan', params: { lugar: v.id, evento: v.eventTypes[0] } } as never);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.white }} contentContainerStyle={{ paddingBottom: insets.bottom + ui.s(16) }}>
      <Hero onPlan={() => router.push('/plan')} />
      <View style={{ gap: ui.s(12), paddingTop: ui.s(12) }}>
        <Events items={landingExperiences()} onPick={(evento) => router.push({ pathname: '/plan', params: { evento } } as never)} />
        <FeaturedVenues state={featured} onPick={openVenue} onAll={() => router.push('/lugares')} />
        <HowItWorks steps={HOW_IT_WORKS} />
        <Closing ctas={ctas} onGo={(c) => router.push(c.href as never)} />
      </View>
    </ScrollView>
  );
}
