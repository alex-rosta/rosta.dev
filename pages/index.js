import { Tabs } from '@/components/ui/tabs';
import {
  KubernetesContent,
  AboutContent,
  HomeLabContent,
} from '@/data/content';
import { aboutPageText } from '@/data/content/aboutPageText';
import { projectCategories } from '@/data/projects';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { WavyBackground } from '@/components/ui/wavy-background';
import { useCurrentMonth } from '@/lib/use-current-month';
const FlipWords = dynamic(() => import('@/components/ui/flip-words'), {
  ssr: false,
});

function CatDescription() {
  return aboutPageText.tabs.cat.description(useCurrentMonth());
}

export default function HomePage() {
  const tabs = [
    {
      title: aboutPageText.tabs.aboutMe.title,
      value: 'about',
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-xl md:text-4xl font-bold text-white bg-gradient-to-br from-green-700 to-green-900 flex items-center">
          <div className="flex-col flex space-y-2">
            <p>
              <FlipWords
                words={aboutPageText.flipWords}
                duration={600}
                className="text-1xl md:text-4xl font-bold text-white"
                suppressHydrationWarning
              />
            </p>
            <Link
              href={aboutPageText.tabs.aboutMe.buttonLink}
              className="text-sm md:text-lg font-normal mt-2"
            >
              {aboutPageText.tabs.aboutMe.description}
              <br />
              <button className="relative inline-flex overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50">
                <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
                <span className="relative inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-3 py-1 text-m font-medium text-white">
                  {aboutPageText.tabs.aboutMe.buttonText}
                </span>
              </button>
            </Link>
          </div>
          <AboutContent />
        </div>
      ),
    },
    {
      title: aboutPageText.tabs.projects.title,
      value: 'projects',
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-white bg-gradient-to-br from-pink-700 to-rose-900 flex flex-col justify-center gap-8">
          <div>
            <h3 className="text-2xl md:text-4xl font-bold mb-3">{aboutPageText.tabs.projects.mainTitle}</h3>
            <p className="text-sm md:text-base text-white/90 max-w-lg">{aboutPageText.tabs.projects.description}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projectCategories.map((cat) => {
              const isExternal = !!cat.href;
              const linkProps = isExternal
                ? { href: cat.href, target: '_blank', rel: 'noopener noreferrer' }
                : { href: `/project/${cat.id}` };
              return (
                <Link
                  key={cat.id}
                  {...linkProps}
                  className="group relative px-6 py-8 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:shadow-xl hover:shadow-pink-500/20 hover:-translate-y-1 cursor-pointer text-center"
                >
                  <span className="text-4xl group-hover:scale-110 transition-transform duration-300 block mb-3">{cat.icon}</span>
                  <h4 className="font-bold text-lg mb-2 group-hover:text-white/100 text-white/90 transition-colors">
                    {cat.title}
                  </h4>
                  <p className="text-sm text-white/80 group-hover:text-white/90 transition-colors">
                    {cat.shortDescription}
                  </p>
                  {isExternal && (
                    <span className="text-xs text-white/60 mt-2 inline-block">↗ External</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      title: aboutPageText.tabs.homelab.title,
      value: 'homelab',
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-xl md:text-4xl font-bold text-white bg-gradient-to-br from-yellow-500 to-yellow-700 flex items-center">
          <div className="flex-col flex space-y-2">
            <p>{aboutPageText.tabs.homelab.mainTitle}</p>
            <Link href={aboutPageText.tabs.homelab.buttonLink} className="text-sm md:text-lg font-normal mt-2">
              {aboutPageText.tabs.homelab.description}
              <button className="relative inline-flex overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50">
                <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
                <span className="relative inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-3 py-1 text-m font-medium text-white">
                  {aboutPageText.tabs.homelab.buttonText}
                </span>
              </button>
            </Link>
          </div>
          <HomeLabContent />
        </div>
      ),
    },
    {
      title: aboutPageText.tabs.cat.title,
      value: 'cat',
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-xl md:text-4xl font-bold text-white bg-gradient-to-br from-blue-700 to-sky-900 flex items-center">
          <div className="flex-col flex space-y-2">
            <p>{aboutPageText.tabs.cat.mainTitle}</p>
            <p className="text-sm md:text-lg font-normal mt-2">
              <CatDescription />
            </p>
          </div>
          <KubernetesContent />
        </div>
      ),
    },
  ];

  return (
    <WavyBackground className="z-40 w-full" containerClassName="h-screen overflow-hidden">
      <div className="h-[20rem] md:h-[40rem] [perspective:1000px] relative flex flex-col max-w-5xl mx-auto w-full items-start justify-start">
        <Tabs tabs={tabs} contentClassName="mt-8 md:mt-16" />
      </div>
    </WavyBackground>
  );
}
