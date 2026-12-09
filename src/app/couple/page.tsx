import Shell from '@/components/Shell';
import StartChoices from '@/components/StartChoices';

export default function CouplePage() {
  return (
    <Shell>
      <section className="flex flex-col gap-4 pb-8 pt-4">
        <h1 className="text-center font-serif text-4xl font-semibold text-ink">Gelang Couple</h1>
        <p className="text-center text-ink/80">
          Rakit satu gelang, lalu buat pasangannya dengan warna yang ditukar. Keduanya dikirim dalam satu kartu.
        </p>
        <StartChoices
          hrefs={{
            inspirasi: '/rakit/inspirasi?mode=couple',
            bantu: `/rakit/tali?next=${encodeURIComponent('/rakit/bantu?mode=couple')}`,
            nol: '/rakit/tali?next=/rakit/editor&from=nol&mode=couple',
          }}
        />
      </section>
    </Shell>
  );
}
