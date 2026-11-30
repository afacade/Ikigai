import ShopWindowHero from '@/components/ShopWindowHero';
import IntroCircles from '@/components/IntroCircles';
import Statement from '@/components/Statement';
import DrinkCarousel from '@/components/DrinkCarousel';
import Teasers from '@/components/Teasers';
import Visit from '@/components/Visit';

export default function Home() {
  return (
    <>
      <ShopWindowHero />
      <IntroCircles />
      <Statement />
      <DrinkCarousel />
      <Teasers />
      <Visit />
    </>
  );
}
