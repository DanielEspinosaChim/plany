/** Landing web: un solo video-scroll con la información encima, mapa interactivo de la península y footer. */
import { HeroScroll } from '@/features/landing/HeroScroll.web';
import { PeninsulaMap } from '@/features/landing/PeninsulaMap.web';
import { SiteFooter, useReveal } from '@/features/landing/Sections.web';
import { SiteMenu } from '@/features/landing/SiteMenu.web';
import { landingCss } from '@/features/landing/styles.web';
import { fonts } from '@/theme/tokens';

export default function Landing() {
  useReveal();
  return (
    <div id="top">
      <link rel="stylesheet" href={fonts.webStylesheet} precedence="default" />
      <style>{landingCss}</style>
      <SiteMenu />
      <main>
        <HeroScroll />
        <PeninsulaMap />
      </main>
      <SiteFooter />
    </div>
  );
}
