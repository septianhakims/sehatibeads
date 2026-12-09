import BraceletView from '@/components/BraceletView';
import ChoiceCard from '@/components/ChoiceCard';
import { colorBeads, getCatalog } from '@/catalog';

// Tiga jalur mulai merakit, dipakai /rakit dan /couple (href-nya beda).
export default function StartChoices({ hrefs }: { hrefs: { inspirasi: string; bantu: string; nol: string } }) {
  const catalog = getCatalog();
  const tones = colorBeads(catalog).filter(b => b.available).slice(0, 3).map(b => b.tone);
  return (
    <div className="flex flex-col gap-3">
      <ChoiceCard
        id="pintu-inspirasi"
        href={hrefs.inspirasi}
        primary
        title="Mulai dari inspirasi"
        description="Pilih desain jadi, lalu ubah warna atau tambah hiasan."
        thumb={<BraceletView strand={catalog.inspirations[0].strand} catalog={catalog} size={56} decorative />}
      />
      <ChoiceCard
        id="pintu-bantu"
        href={hrefs.bantu}
        title="Bantu aku pilih"
        description="Pilih gaya, warna favorit, dan nama. Usulan desainnya langsung muncul."
        thumb={
          <svg width="44" height="44" viewBox="0 0 44 44">
            {tones.map((tone, i) => (
              <circle key={i} cx={[16, 28, 22][i]} cy={[18, 18, 28][i]} r={9} fill={tone} stroke="rgba(74,58,62,.2)" />
            ))}
          </svg>
        }
      />
      <ChoiceCard
        id="pintu-nol"
        href={hrefs.nol}
        title="Rakit dari nol"
        description="Mulai dari gelang polos, atur manik dan hiasan sendiri."
        thumb={
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" className="text-ink/40">
            <circle cx="22" cy="22" r="17" strokeWidth="2" strokeDasharray="3 4" />
            <path d="M22 16v12M16 22h12" strokeWidth="2" strokeLinecap="round" />
          </svg>
        }
      />
    </div>
  );
}
