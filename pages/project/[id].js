import { projectCategories } from '@/data/projects';
import Image from 'next/image';
import Link from 'next/link';

export async function getStaticPaths() {
  const paths = projectCategories
    .filter((c) => c.projects)
    .map((c) => ({ params: { id: c.id } }));
  return { paths, fallback: false };
}

export async function getStaticProps({ params }) {
  const category = projectCategories.find((c) => c.id === params.id);
  if (!category || !category.projects) {
    return { notFound: true };
  }
  return { props: { category } };
}

export default function ProjectPage({ category }) {

  return (
    <div className="w-full bg-white dark:bg-neutral-950 min-h-screen pt-24">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-12 mb-12 border-b border-neutral-200 dark:border-neutral-800">
        <Link href="/" className="text-green-600 dark:text-green-400 hover:underline mb-4 inline-block">
          ← Back to home
        </Link>
        <div className="flex items-center gap-4 mb-6">
          <span className="text-5xl">{category.icon}</span>
          <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white">
            {category.title}
          </h1>
        </div>
        <p className="text-neutral-700 dark:text-neutral-300 text-lg max-w-2xl">
          {category.description}
        </p>
      </div>

      {/* Featured Image */}
      {category.image && (
        <div className="max-w-4xl mx-auto px-4 md:px-8 mb-16">
          <div className="relative w-full h-80 md:h-96 rounded-xl overflow-hidden">
            <Image
              src={category.image}
              alt={category.title}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        </div>
      )}

      {/* Projects Section */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 pb-20">
        <h2 className="text-3xl font-bold text-black dark:text-white mb-12">
          Projects
        </h2>

        <div className="space-y-8">
          {category.projects.map((project, idx) => (
            <div
              key={idx}
              className="bg-neutral-50 dark:bg-neutral-900 rounded-xl p-8 border border-neutral-200 dark:border-neutral-800 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-300"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-black dark:text-white">
                    {project.title}
                  </h3>
                  <p className="text-green-600 dark:text-green-400 font-semibold mt-1">
                    {project.company}
                  </p>
                </div>
                <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-800 px-3 py-1 rounded-full whitespace-nowrap">
                  {project.period}
                </span>
              </div>

              <p className="text-neutral-700 dark:text-neutral-300 mb-6 text-base leading-relaxed">
                {project.description}
              </p>

              {project.technologies && project.technologies.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-3">
                  Technologies
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              )}

              {project.link && (
                <div className="mb-6">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors duration-300"
                  >
                    View Project →
                  </a>
                </div>
              )}

              {project.impact && (
                <div className="pt-4 border-t border-neutral-200 dark:border-neutral-700">
                  <h4 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">
                    Impact
                  </h4>
                  <p className="text-neutral-700 dark:text-neutral-300 text-sm italic">
                    ✨ {project.impact}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
