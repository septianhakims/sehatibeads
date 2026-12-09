import Shell from '@/components/Shell';
import StartChoices from '@/components/StartChoices';

export default function RakitPage() {
  return (
    <Shell>
      <section className="flex flex-col gap-4 pb-8 pt-4">
        <h1 className="text-center font-serif text-4xl font-semibold text-ink">Rakit Gelangmu</h1>
        <p className="text-center text-ink/80">Mau mulai dari mana?</p>
        <StartChoices hrefs={{ inspirasi: '/rakit/inspirasi', bantu: '/rakit/tali?next=/rakit/bantu', nol: '/rakit/tali?next=/rakit/editor&from=nol' }} />
      </section>
    </Shell>
  );
}
