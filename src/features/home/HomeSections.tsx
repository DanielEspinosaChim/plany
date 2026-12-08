import type { ReactNode } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { heroSource } from '@/components/ui/heroImages';
import { remoteImage } from '@/components/ui/remoteImage';
import { Loading } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { VENUE_TYPE_LABELS, type EventType, type Venue } from '@/features/catalog/types';
import type { AsyncState } from '@/features/catalog/useAsync';
import type { LandingExperience } from '@/features/landing/landingContent';
import { colors, ui } from '@/theme/tokens';

import type { HomeCta } from './homeContent';

/** Portada a sangre con un cuadro del video, igual que la landing web pero sin video-scroll. */
export function Hero({ onPlan }: { onPlan: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.round(Math.min(72, Math.max(44, width * 0.12)));
  return (
    <ImageBackground
      source={heroSource('home')}
      resizeMode="cover"
      imageStyle={styles.fill}
      style={[styles.hero, { minHeight: Math.max(560, height * 0.86) }]}
      accessibilityIgnoresInvertColors
    >
      <View style={styles.tint} />
      <View style={[styles.pad, { paddingTop: insets.top + ui.s(5) }]}>
        <Text tone="white" style={styles.logo}>
          plany
        </Text>
      </View>
      <View style={[styles.pad, { gap: ui.s(5), paddingBottom: ui.s(12) }]}>
        <Text variant="label" style={{ color: colors.whiteMuted }}>
          Pedidas · Despedidas · Cumpleaños
        </Text>
        <Text
          variant="display"
          tone="white"
          accessibilityRole="header"
          style={{ fontSize: size, lineHeight: size * 1.02, letterSpacing: -size * 0.045 }}
        >
          Celebra en los lugares más bellos de Yucatán.
        </Text>
        <Text style={{ color: colors.whiteMuted, fontSize: ui.font.md, lineHeight: 24 }}>
          Cenotes, haciendas y vistas. Arma tu plan, ve el precio al momento y aparta tu fecha.
        </Text>
        <View style={{ alignSelf: 'flex-start' }}>
          <Button variant="light" label="Arma tu plan" onPress={onPlan} />
        </View>
      </View>
    </ImageBackground>
  );
}

function Block({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <View style={styles.block}>
      <View style={{ gap: ui.s(2) }}>
        <Text variant="label" tone="gray">
          {n}
        </Text>
        <Text variant="title">{title}</Text>
      </View>
      {children}
    </View>
  );
}

export function Events({ items, onPick }: { items: LandingExperience[]; onPick: (e: EventType) => void }) {
  return (
    <Block n="Eventos" title="¿Qué celebramos?">
      {items.map((e) => (
        <Pressable
          key={e.eventType}
          accessibilityRole="button"
          accessibilityLabel={`${e.name}, desde ${e.fromPrice}`}
          onPress={() => onPick(e.eventType)}
          style={styles.row}
        >
          <Text style={{ fontSize: ui.font.lg, fontWeight: '500' }}>{e.name}</Text>
          <Text tone="gray">{e.description}</Text>
          <Text style={{ fontWeight: '500' }}>desde {e.fromPrice} →</Text>
        </Pressable>
      ))}
    </Block>
  );
}

export function FeaturedVenues({
  state,
  onPick,
  onAll,
}: {
  state: AsyncState<Venue[]>;
  onPick: (v: Venue) => void;
  onAll: () => void;
}) {
  if (state.status === 'ok' && state.data.length === 0) return null;
  return (
    <Block n="Lugares" title="Lugares destacados">
      {state.status === 'loading' ? <Loading /> : null}
      {state.status === 'error' ? <Text tone="gray">No pudimos cargar los lugares</Text> : null}
      {state.status === 'ok' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: ui.s(4) }}>
          {state.data.map((v) => (
            <VenueCard key={v.id} v={v} onPress={() => onPick(v)} />
          ))}
        </ScrollView>
      ) : null}
      <View style={{ alignSelf: 'flex-start' }}>
        <Button variant="ghost" label="Ver todos los lugares" onPress={onAll} />
      </View>
    </Block>
  );
}

function VenueCard({ v, onPress }: { v: Venue; onPress: () => void }) {
  const photo = remoteImage(v.imageUrls);
  const meta = `${VENUE_TYPE_LABELS[v.type]} · ${v.zone}`;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${v.name}, ${meta}`} onPress={onPress} style={styles.card}>
      {photo ? (
        <Image source={photo} style={styles.cardImage} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[styles.cardImage, { backgroundColor: colors.surface }]} />
      )}
      <View style={{ padding: ui.s(4), gap: ui.s(1) }}>
        <Text style={{ fontSize: ui.font.lg, fontWeight: '500' }}>{v.name}</Text>
        <Text tone="gray">{meta}</Text>
      </View>
    </Pressable>
  );
}

export function HowItWorks({ steps }: { steps: readonly { title: string; text: string }[] }) {
  return (
    <Block n="Proceso" title="Cómo funciona">
      {steps.map((s, i) => (
        <View key={s.title} style={styles.step}>
          <Text variant="label" tone="gray">
            {String(i + 1).padStart(2, '0')}
          </Text>
          <View style={{ flex: 1, gap: ui.s(1) }}>
            <Text style={{ fontSize: ui.font.lg, fontWeight: '500' }}>{s.title}</Text>
            <Text tone="gray">{s.text}</Text>
          </View>
        </View>
      ))}
    </Block>
  );
}

export function Closing({ ctas, onGo }: { ctas: HomeCta[]; onGo: (c: HomeCta) => void }) {
  return (
    <Block n="Plany" title="¿Lista para celebrar?">
      <View style={{ gap: ui.s(3) }}>
        {ctas.map((c) => (
          <Button key={c.href} variant={c.primary ? 'primary' : 'ghost'} label={c.label} onPress={() => onGo(c)} />
        ))}
      </View>
    </Block>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', backgroundColor: colors.black, justifyContent: 'space-between' },
  fill: { width: '100%', height: '100%' },
  tint: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.heroTint },
  pad: { paddingHorizontal: ui.s(6) },
  logo: { fontSize: 26, fontWeight: '600', letterSpacing: -1.3 },
  block: { gap: ui.s(6), marginHorizontal: ui.s(6), paddingTop: ui.s(8), borderTopWidth: 1, borderColor: colors.line },
  row: { gap: ui.s(1), paddingVertical: ui.s(4), borderBottomWidth: 1, borderColor: colors.line },
  card: { width: 260, borderRadius: ui.radius.card, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', backgroundColor: colors.white },
  cardImage: { width: '100%', aspectRatio: 4 / 3 },
  step: { flexDirection: 'row', gap: ui.s(5), paddingVertical: ui.s(3) },
});
