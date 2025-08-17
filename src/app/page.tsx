"use client";

import { useState, useMemo } from 'react';
import { useObjects } from '@/hooks/use-objects';
import type { TrackableObject, SubObject } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PlusCircle, QrCode, Search } from 'lucide-react';
import ObjectForm from '@/components/object-form';
import ObjectCard from '@/components/object-card';
import ObjectDetails from '@/components/object-details';
import QrScanner from '@/components/qr-scanner';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

interface SearchResult {
  object: TrackableObject;
  matchingSubObjects: number;
}

export default function Home() {
  const { objects, addObject, deleteObject, isLoaded } = useObjects();
  const [searchQuery, setSearchQuery] = useState('');
  const [tagQuery, setTagQuery] = useState('');
  const [isAddSheetOpen, setAddSheetOpen] = useState(false);
  const [isScannerOpen, setScannerOpen] = useState(false);
  const [selectedObject, setSelectedObject] = useState<TrackableObject | null>(null);
  const { toast } = useToast();

  const filteredObjects: SearchResult[] = useMemo(() => {
    if (!searchQuery && !tagQuery) {
      return objects.map(obj => ({ object: obj, matchingSubObjects: 0 }));
    }

    const searchLower = searchQuery.toLowerCase();
    const tagsLower = tagQuery.toLowerCase().split(',').map(t => t.trim()).filter(Boolean);
    const hasTagQuery = tagsLower.length > 0;

    return objects
      .map(obj => {
        const matchesDescription = (obj: TrackableObject | SubObject) =>
          !searchQuery || obj.name.toLowerCase().includes(searchLower) || obj.description.toLowerCase().includes(searchLower);

        const matchesTags = (obj: TrackableObject | SubObject) =>
          !hasTagQuery || tagsLower.every(t => obj.tags.some(ot => ot.toLowerCase().includes(t)));

        const isParentMatch = matchesDescription(obj) && matchesTags(obj);

        const matchingSubObjects = (obj.subObjects || []).filter(subObj =>
          matchesDescription(subObj) && matchesTags(subObj)
        );

        if (isParentMatch || matchingSubObjects.length > 0) {
          return { object: obj, matchingSubObjects: isParentMatch ? -1 : matchingSubObjects.length };
        }

        return null;
      })
      .filter((result): result is SearchResult => result !== null);
  }, [objects, searchQuery, tagQuery]);

  const handleScannedId = (id: string) => {
    setScannerOpen(false);
    const foundObject = objects.find(obj => obj.id === id);
    if (foundObject) {
      setSelectedObject(foundObject);
    } else {
      toast({
        title: "Objeto No Encontrado",
        description: "No existe ningún objeto con el código QR escaneado en tu colección.",
        variant: "destructive"
      });
    }
  };
  
  const handleObjectAdded = () => {
    setAddSheetOpen(false);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <QrCode className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">QR Track</h1>
          </div>
          <Sheet open={isAddSheetOpen} onOpenChange={setAddSheetOpen}>
            <SheetTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Agregar Objeto
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Agregar un Nuevo Objeto</SheetTitle>
                <SheetDescription>
                  Toma una foto, describe tu artículo y agrega etiquetas para mantenerlo organizado.
                </SheetDescription>
              </SheetHeader>
              <ObjectForm 
                onSave={(data) => {
                  addObject(data);
                  handleObjectAdded();
                }} 
              />
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-6">
        <div className="mb-8 bg-card p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Encuentra Tus Cosas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o descripción..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <Input
                placeholder="Filtrar por etiquetas (ej. cocina, herramientas)"
                value={tagQuery}
                onChange={e => setTagQuery(e.target.value)}
              />
            </div>
            <Dialog open={isScannerOpen} onOpenChange={setScannerOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  <QrCode className="mr-2 h-4 w-4" />
                  Escanear Código QR
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Escanear Código QR</DialogTitle>
                </DialogHeader>
                <QrScanner onScan={handleScannedId} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {!isLoaded ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
               <div key={i} className="flex flex-col space-y-3">
                 <Skeleton className="h-[200px] w-full rounded-xl" />
                 <div className="space-y-2">
                   <Skeleton className="h-4 w-[200px]" />
                   <Skeleton className="h-4 w-[150px]" />
                 </div>
               </div>
            ))}
          </div>
        ) : filteredObjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredObjects.map(({ object, matchingSubObjects }) => (
              <ObjectCard 
                key={object.id} 
                object={object} 
                onSelect={() => setSelectedObject(object)}
                matchCount={matchingSubObjects}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No se encontraron objetos. ¡Intenta ajustar tu búsqueda o agrega uno nuevo!</p>
          </div>
        )}
      </main>

      <Dialog open={!!selectedObject} onOpenChange={(isOpen) => !isOpen && setSelectedObject(null)}>
        <DialogContent className="sm:max-w-2xl">
          {selectedObject && <ObjectDetails 
            object={selectedObject} 
            onDelete={() => deleteObject(selectedObject.id)}
            onClose={() => setSelectedObject(null)}
          />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
