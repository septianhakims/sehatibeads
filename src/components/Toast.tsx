export default function Toast({ message }: { message: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
      <p role="status" className="max-w-[440px] rounded-2xl bg-ink px-4 py-3 text-center text-sm text-white shadow-lg">
        {message}
      </p>
    </div>
  );
}
