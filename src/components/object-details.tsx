import type { TrackableObject, SubObject } from '@/lib/types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from './ui/dialog';
import Image from 'next/image';
import { Trash2, Download, PlusCircle } from 'lucide-react';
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
import { useObjects } from '@/hooks/use-objects';
import { useState } from 'react';
import ObjectForm from './object-form';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';

interface ObjectDetailsProps {
  object: TrackableObject;
  onDelete: () => void;
  onClose: () => void;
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
                    title: "PDF Descargado",
                    description: "El PDF del Código QR ha sido guardado.",
                });
            };
        } catch (error) {
            console.error("Failed to download PDF", error);
            toast({
                title: "Error",
                description: "No se pudo descargar el Código QR como PDF.",
                variant: "destructive"
            });
        }
    };

    return (
        <div className="bg-white p-4 rounded-lg border flex flex-col items-center">
            <Image src={qrUrl} alt="QR Code" width={200} height={200} unoptimized />
            <div className="flex items-center gap-4 mt-2">
                <Button variant="link" asChild>
                    <a href={qrUrl} download={`qr-code-${object.id}.png`}>Descargar PNG</a>
                </Button>
                <Button variant="link" onClick={handleDownloadPdf}>
                    Descargar PDF
                </Button>
            </div>
        </div>
    );
}

function SubObjectCard({ subObject, parentId, onDelete }: { subObject: SubObject, parentId: string, onDelete: () => void }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-0">
        <div className="aspect-square relative w-full overflow-hidden">
          <Image
            src={subObject.imageBase64}
            alt={subObject.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="text-md font-semibold mb-2 truncate">{subObject.name}</CardTitle>
        <p className="text-sm text-muted-foreground line-clamp-2">{subObject.description}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {subObject.tags.map(tag => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" className="w-full mt-4">
              <Trash2 className="mr-2 h-4 w-4" /> Eliminar
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Esto eliminará permanentemente el sub-objeto "{subObject.name}".
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete}>Eliminar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}


export default function ObjectDetails({ object, onDelete, onClose }: ObjectDetailsProps) {
  const [isAddSheetOpen, setAddSheetOpen] = useState(false);
  const { addSubObject, deleteSubObject } = useObjects();

  const handleAddSubObject = (data: Omit<SubObject, 'id'>) => {
    addSubObject(object.id, data);
    setAddSheetOpen(false);
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{object.name}</DialogTitle>
        <DialogDescription>
          Agregado el {new Date(object.createdAt).toLocaleDateString()}
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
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
        
        <Separator className="my-4" />

        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Sub-Objetos</h3>
             <Dialog open={isAddSheetOpen} onOpenChange={setAddSheetOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Agregar Sub-objeto
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Agregar un Nuevo Sub-objeto</DialogTitle>
                  <DialogDescription>
                    Agrega un artículo que esté dentro de "{object.name}".
                  </DialogDescription>
                </DialogHeader>
                <ObjectForm 
                  onSave={handleAddSubObject}
                  isSubObjectForm={true}
                />
              </DialogContent>
            </Dialog>
          </div>

          {object.subObjects && object.subObjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {object.subObjects.map(subObj => (
                <SubObjectCard key={subObj.id} subObject={subObj} parentId={object.id} onDelete={() => deleteSubObject(object.id, subObj.id)} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-sm text-muted-foreground bg-muted/50 rounded-lg">
              <p>Aún no hay sub-objetos.</p>
              <p>Agrega artículos dentro de "{object.name}" para llevar un registro.</p>
            </div>
          )}
        </div>
      </div>
       <DialogFooter className="sm:justify-between !mt-6">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="mr-2 h-4 w-4" /> Eliminar Objeto Padre
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción no se puede deshacer. Esto eliminará permanentemente el objeto "{object.name}" y todos sus sub-objetos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => {
                    onDelete();
                    onClose();
                  }}>Eliminar</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </DialogFooter>
    </>
  );
}
