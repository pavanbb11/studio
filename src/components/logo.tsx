import { Leaf } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <Leaf className="h-7 w-7 text-primary" />
      <h1 className="font-headline text-3xl font-medium text-primary tracking-tight">
        PlantDoc
      </h1>
    </div>
  );
}
