import Link from 'next/link';
import { generateMetaTags } from '../utils/meta-tags';
import { ForwardToStory } from './ForwardToStory';

export const metadata = {
  ...generateMetaTags({
    title: 'The Timeline Is Now the Bible Story - Bible Annals',
    description: 'The Bible Annals timeline has become the Bible story: every event in order, with a map, date and passage.',
    url: '/',
  }),
  robots: { index: false, follow: true },
};

/** The old timeline's address. It sends visitors, and any era they linked to, to the story. */
export default function TimelinePage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <ForwardToStory />
      <h1 className="font-serif text-3xl font-bold">The timeline is now the Bible story</h1>
      <p className="mt-3 text-lg">Every event in order, with a map, date and passage, and a page for each era.</p>
      <p className="mt-6"><Link href="/" className="font-semibold text-[#17457F] underline underline-offset-2">Open the Bible story</Link></p>
    </div>
  );
}
