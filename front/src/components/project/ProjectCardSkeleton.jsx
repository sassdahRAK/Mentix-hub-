export default function ProjectCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 flex flex-col">
      <div className="h-44 skeleton" />
      <div className="p-4 flex flex-col gap-3">
        <div className="h-4 skeleton rounded w-3/4" />
        <div className="h-3 skeleton rounded w-1/2" />
        <div className="h-3 skeleton rounded w-full" />
        <div className="h-3 skeleton rounded w-4/5" />
        <div className="flex gap-4 pt-2">
          <div className="h-3 skeleton rounded w-10" />
          <div className="h-3 skeleton rounded w-10" />
          <div className="h-3 skeleton rounded w-10" />
        </div>
      </div>
    </div>
  );
}
