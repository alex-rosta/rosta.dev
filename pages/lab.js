import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { TracingBeam } from '@/components/ui/tracing-beam';
import { homelabContent } from '@/data/content/lab';

export default function LabPage() {
  return (
    <div className="w-full">
      {/* Back Button */}
      <div className="max-w-2xl mx-auto px-10 pt-24 pb-8">
        <Link href="/" className="text-green-600 dark:text-green-400 hover:underline text-sm font-medium inline-flex items-center gap-1">
          ← Back to home
        </Link>
      </div>
      <TracingBeam className="px-10">
      <div className="max-w-2xl mx-auto antialiased pt-4 relative">
        {homelabContent.map((item, index) => (
          <div key={`content-${index}`} className="mb-10">
            <h2 className="bg-black text-white rounded-full text-base font-bold w-fit px-4 py-1 mb-4">
              {item.badge}
            </h2>

            <p className="text-xl mb-4">{item.title}</p>

            <div className="text-base font-bold prose prose-sm dark:prose-invert">
              {item?.image && (
                <Image
                  src={item.image}
                  alt={item.imageAlt || "homelab image"}
                  width={1000}
                  height={Math.round((1000 * item.image.height) / item.image.width)}
                  className="rounded-lg mb-10 object-cover"
                />
              )}
              <p>{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </TracingBeam>
    </div>
  );
}
