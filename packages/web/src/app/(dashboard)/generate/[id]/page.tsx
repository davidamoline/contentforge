import { getGeneration } from '@/lib/actions/generations';
import { Header } from '@/components/layout/header';
import { ResultsView } from '@/components/generate/results-view';
import { notFound } from 'next/navigation';

export default async function GenerationResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const generation = await getGeneration(id);
  if (!generation) notFound();

  return (
    <>
      <Header title={generation.topic} />
      <div className="p-6">
        <ResultsView generation={generation} />
      </div>
    </>
  );
}
