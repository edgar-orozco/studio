import type { TrackableObject } from '@/lib/types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import Image from 'next/image';
import { Trash2, Download } from 'lucide-react';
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
import jsPDF from 'jspdf';
import { useToast } from '@/hooks/use-toast';

interface ObjectDetailsProps {
  object: TrackableObject;
  onDelete: () => void;
}

function QRCodeDisplay({ object }: { object: TrackableObject }) {
    const { toast } = useToast();
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(object.id)}&size=200x200&bgcolor=ffffff`;

    const handleDownloadPdf = async () => {
        try {
            const doc = new jsPDF();
            
            doc.setFontSize(22);
            doc.text(object.name, 105, 20, { align: 'center' });

            const response = await fetch(qrUrl);
            const blob = await response.blob();
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result as string;
                doc.addImage(base64data, 'PNG', 65, 40, 80, 80);
                doc.save(`qr-code-${object.id}.pdf`);
                 toast({
                    title: "PDF Downloaded",
                    description: "QR Code PDF has been saved.",
                });
            };
        } catch (error) {
            console.error("Failed to download PDF", error);
            toast({
                title: "Error",
                description: "Could not download the QR Code as a PDF.",
                variant: "destructive"
            });
        }
    };

    return (
        <div className="bg-white p-4 rounded-lg border flex flex-col items-center">
            <Image src={qrUrl} alt="QR Code" width={200} height={200} unoptimized />
            <div className="flex items-center gap-4 mt-2">
                <Button variant="link" asChild>
                    <a href={qrUrl} download={`qr-code-${object.id}.png`}>Download PNG</a>
                </Button>
                <Button variant="link" onClick={handleDownloadPdf}>
                    Download PDF
                </Button>
            </div>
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
        <QRCodeDisplay object={object} />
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
