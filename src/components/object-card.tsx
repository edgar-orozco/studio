import type { TrackableObject } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

interface ObjectCardProps {
  object: TrackableObject;
  onSelect: () => void;
}

export default function ObjectCard({ object, onSelect }: ObjectCardProps) {
  return (
    <Card onClick={onSelect} className="cursor-pointer hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col group">
      <CardHeader className="p-0">
        <div className="aspect-square relative w-full overflow-hidden">
            <Image
              src={object.imageBase64}
              alt={object.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-semibold mb-2 truncate">{object.name}</CardTitle>
        <p className="text-sm text-muted-foreground line-clamp-2">{object.description}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <div className="flex flex-wrap gap-1">
          {object.tags.slice(0, 3).map(tag => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
          {object.tags.length > 3 && <Badge variant="secondary">...</Badge>}
        </div>
      </CardFooter>
    </Card>
  );
}
