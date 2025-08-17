import type { TrackableObject } from '@/lib/types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface ObjectDetailsProps {
  object: TrackableObject;
  onDelete: () => void;
}

function QRCodeDisplay({ value }: { value: string }) {
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(value)}&size=200x200&bgcolor=ffffff`;
    return (
        <div className="bg-white p-4 rounded-lg border flex flex-col items-center">
            <Image src={qrUrl} alt="QR Code" width={200} height={200} />
            <Button variant="link" className="mt-2" asChild>
                <a href={qrUrl} download={`qr-code-${value}.png`}>Download QR</a>
            </Button>
        </div>
    );
}

export default function ObjectDetails({ object, onDelete }: ObjectDetailsProps) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>{object.name}</DialogTitle>
        <DialogDescription>
          Added on {new Date(object.createdAt).toLocaleDateString()}
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
             <Image src={object.imageBase64} alt={object.name} fill className="object-contain" />
        </div>
        <p>{object.description}</p>
        <div className="flex flex-wrap gap-2">
          {object.tags.map(tag => (
            <Badge key={tag} variant="outline">{tag}</Badge>
          ))}
        </div>
        <QRCodeDisplay value={object.id} />
      </div>
       <DialogFooter className="sm:justify-between">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the object "{object.name}".
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </DialogFooter>
    </>
  );
}
