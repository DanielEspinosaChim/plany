import { Link } from 'expo-router';
import { Linking } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card, Page, Row, Section } from '@/components/ui/Page';
import { Text } from '@/components/ui/Text';
import { contactEnv, contactLinks } from '@/features/contact/contactLinks';

export default function ContactoScreen() {
  const links = contactLinks(contactEnv());
  const hasChannel = !!(links.whatsapp || links.email);

  return (
    <Page hero="contacto" kicker="Hablemos" title="Contacto" maxWidth={820}>
      <Card>
        <Text>Cuéntanos qué celebras, la fecha y cuántas personas. Te respondemos con opciones y precio.</Text>
        {hasChannel ? (
          <Row>
            {links.whatsapp ? <Button label="Escríbenos por WhatsApp" onPress={() => Linking.openURL(links.whatsapp!)} /> : null}
            {links.email ? <Button variant="ghost" label="Mandar correo" onPress={() => Linking.openURL(links.email!)} /> : null}
          </Row>
        ) : (
          <Text tone="gray">Muy pronto publicaremos nuestro WhatsApp y correo. Mientras tanto, agenda una llamada.</Text>
        )}
      </Card>
      <Section title="¿Prefieres que te llamemos?">
        <Text tone="gray">Elige día y hora; una planner te llama para armar tu plan contigo.</Text>
        <Link href="/cuenta/llamada">
          <Text style={{ textDecorationLine: 'underline' }}>Agendar llamada →</Text>
        </Link>
      </Section>
    </Page>
  );
}
