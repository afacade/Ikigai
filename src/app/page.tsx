import DoorwayHero from '@/components/DoorwayHero';
import IntroCircles from '@/components/IntroCircles';
import Statement from '@/components/Statement';
import DrinkCarousel from '@/components/DrinkCarousel';
import Teasers from '@/components/Teasers';
import Visit from '@/components/Visit';

export default function Home() {
  return (
    <>
      <DoorwayHero />
      <IntroCircles />
      <DrinkCarousel />
      <Statement />
      <Teasers />
      <Visit />
    </>
  );
}
