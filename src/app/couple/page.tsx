import Shell from '@/components/Shell';
import DoorButton from '@/components/DoorButton';

export default function CouplePage() {
  return (
    <Shell>
      <section className="flex flex-col gap-4 pb-8 pt-4">
        <h1 className="text-center font-serif text-4xl font-semibold text-ink">Gelang Couple</h1>
        <p className="text-center text-ink/80">
          Rakit satu gelang, lalu buat pasangannya dengan warna yang ditukar. Keduanya dikirim dalam satu kartu.
        </p>
        <div className="flex flex-col gap-3">
          <DoorButton href="/rakit/inspirasi?mode=couple" variant="primary">Mulai dari inspirasi</DoorButton>
          <DoorButton href={`/rakit/tali?next=${encodeURIComponent('/rakit/bantu?mode=couple')}`} variant="outline">Bantu aku pilih</DoorButton>
          <DoorButton href="/rakit/tali?next=/rakit/editor&from=nol&mode=couple" variant="outline">Rakit dari nol</DoorButton>
        </div>
      </section>
    </Shell>
  );
}
