import Shell from '@/components/Shell';
import { StitchArt } from '@/components/StitchArt';
import BraceletView from '@/components/BraceletView';
import DoorButton from '@/components/DoorButton';
import CollectionCard from '@/components/CollectionCard';
import { getCatalog } from '@/catalog';

const STEPS = ['Pilih tali & ukuran', 'Rakit manik & hiasan', 'Pesan lewat WhatsApp'];

export default function Home() {
  const catalog = getCatalog();
  const first = catalog.collections[0];
  return (
    <Shell>
      <section className="flex flex-col items-center gap-3 pb-6 pt-2 text-center">
        <StitchArt kind="bow" width={96} animate />
        <p className="text-[11px] font-semibold tracking-[0.3em] text-ink/70">HANDMADE WITH LOVE</p>
        <h1 className="font-serif text-5xl font-semibold text-ink">
          Sehati <i className="text-accent">Beads</i>
        </h1>
        {first && <BraceletView strand={first.strand} catalog={catalog} size={160} decorative />}
        <div className="mt-2 flex w-full flex-col gap-3">
          <DoorButton href="/rakit" variant="primary">Rakit Gelangmu</DoorButton>
          <DoorButton href="/koleksi" variant="outline">Lihat Koleksi</DoorButton>
          <DoorButton href="/couple" variant="outline">Gelang Couple</DoorButton>
        </div>
      </section>

      <div className="flex justify-center py-4">
        <StitchArt kind="divider" width={120} />
      </div>

      <section className="flex flex-col gap-4 pb-6">
        <h2 className="text-center font-serif text-3xl font-semibold text-ink">Koleksi</h2>
        <div className="grid grid-cols-2 gap-3">
          {catalog.collections.map(design => (
            <CollectionCard key={design.slug} design={design} catalog={catalog} />
          ))}
        </div>
      </section>

      <div className="flex justify-center py-4">
        <StitchArt kind="divider" width={120} />
      </div>

      <section className="flex flex-col gap-4 pb-8">
        <h2 className="text-center font-serif text-3xl font-semibold text-ink">Cara kerja</h2>
        <ol className="flex flex-col gap-3">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-3 text-ink">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-soft font-serif text-lg text-accent">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </Shell>
  );
}
