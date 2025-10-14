import { Leaf } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="p-2 bg-primary/10 rounded-lg">
        <Leaf className="h-6 w-6 text-primary" />
      </div>
      <h1 className="font-headline text-2xl font-bold text-primary tracking-tight">
        PlantDoc
      </h1>
    </div>
  );
}
