"use client";
import { useState, useEffect, useCallback } from 'react';
import type { TrackableObject, SubObject } from '@/lib/types';
import { useToast } from './use-toast';

const STORAGE_KEY = 'qr-track-objects';

export function useObjects() {
  const [objects, setObjects] = useState<TrackableObject[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const items = window.localStorage.getItem(STORAGE_KEY);
      if (items) {
        setObjects(JSON.parse(items));
      }
    } catch (error) {
      console.error("Failed to load objects from local storage", error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los objetos guardados.",
        variant: "destructive"
      });
    }
    setIsLoaded(true);
  }, [toast]);
  
  const saveObjects = useCallback((newObjects: TrackableObject[]) => {
    try {
      setObjects(newObjects);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newObjects));
    } catch (error) {
       console.error("Failed to save objects to local storage", error);
       toast({
        title: "Error",
        description: "No se pudieron guardar los objetos. Tus cambios podrían perderse.",
        variant: "destructive"
      });
    }
  }, [toast]);

  const addObject = useCallback((newObjectData: Omit<TrackableObject, 'id' | 'createdAt'>) => {
    const objectWithId: TrackableObject = {
      ...newObjectData,
      id: self.crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      subObjects: [],
    };
    const newObjects = [objectWithId, ...objects];
    saveObjects(newObjects);
    toast({
      title: "Objeto Guardado",
      description: `"${objectWithId.name}" ha sido agregado a tu colección.`,
    });
    return objectWithId;
  }, [objects, saveObjects, toast]);

  const getObjectById = useCallback((id: string) => {
    return objects.find(obj => obj.id === id);
  }, [objects]);

  const deleteObject = useCallback((id: string) => {
    const objectToDelete = getObjectById(id);
    if (objectToDelete) {
      const newObjects = objects.filter(obj => obj.id !== id);
      saveObjects(newObjects);
      toast({
        title: "Objeto Eliminado",
        description: `"${objectToDelete.name}" ha sido eliminado.`,
      });
    }
  }, [objects, getObjectById, saveObjects, toast]);

  const addSubObject = useCallback((parentId: string, subObjectData: Omit<SubObject, 'id'>) => {
    const newSubObject: SubObject = {
      ...subObjectData,
      id: self.crypto.randomUUID(),
    };
    const newObjects = objects.map(obj => {
      if (obj.id === parentId) {
        return {
          ...obj,
          subObjects: [...(obj.subObjects || []), newSubObject]
        };
      }
      return obj;
    });
    saveObjects(newObjects);
    toast({
      title: "Sub-objeto Agregado",
      description: `"${newSubObject.name}" ha sido agregado.`,
    });
  }, [objects, saveObjects, toast]);

  const deleteSubObject = useCallback((parentId: string, subObjectId: string) => {
    let subObjectName = 'sub-objeto';
    const newObjects = objects.map(obj => {
      if (obj.id === parentId) {
        const subObjectToDelete = obj.subObjects?.find(so => so.id === subObjectId);
        if (subObjectToDelete) {
          subObjectName = subObjectToDelete.name;
        }
        return {
          ...obj,
          subObjects: (obj.subObjects || []).filter(so => so.id !== subObjectId)
        };
      }
      return obj;
    });
    saveObjects(newObjects);
    toast({
      title: "Sub-objeto Eliminado",
      description: `"${subObjectName}" ha sido eliminado.`,
    });
  }, [objects, saveObjects, toast]);

  return { objects, addObject, getObjectById, deleteObject, addSubObject, deleteSubObject, isLoaded, setObjects: saveObjects };
}
