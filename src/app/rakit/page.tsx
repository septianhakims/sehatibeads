import Shell from '@/components/Shell';
import DoorButton from '@/components/DoorButton';

export default function RakitPage() {
  return (
    <Shell>
      <section className="flex flex-col gap-4 pb-8 pt-4">
        <h1 className="text-center font-serif text-4xl font-semibold text-ink">Rakit Gelangmu</h1>
        <p className="text-center text-ink/80">Mau mulai dari mana?</p>
        <div className="flex flex-col gap-3">
          <DoorButton href="/rakit/inspirasi" variant="primary">Mulai dari inspirasi</DoorButton>
          <DoorButton href="/rakit/tali?next=/rakit/bantu" variant="outline">Bantu aku pilih</DoorButton>
          <DoorButton href="/rakit/tali?next=/rakit/editor&from=nol" variant="outline">Rakit dari nol</DoorButton>
        </div>
      </section>
    </Shell>
  );
}
