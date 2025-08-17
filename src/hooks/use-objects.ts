"use client";
import { useState, useEffect, useCallback } from 'react';
import type { TrackableObject } from '@/lib/types';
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
        description: "Could not load saved objects.",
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
        description: "Could not save objects. Your changes might be lost.",
        variant: "destructive"
      });
    }
  }, [toast]);

  const addObject = useCallback((newObjectData: Omit<TrackableObject, 'id' | 'createdAt'>) => {
    const objectWithId: TrackableObject = {
      ...newObjectData,
      id: self.crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const newObjects = [objectWithId, ...objects];
    saveObjects(newObjects);
    toast({
      title: "Object Saved",
      description: `"${objectWithId.name}" has been added to your collection.`,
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
        title: "Object Deleted",
        description: `"${objectToDelete.name}" has been removed.`,
      });
    }
  }, [objects, getObjectById, saveObjects, toast]);

  return { objects, addObject, getObjectById, deleteObject, isLoaded, setObjects: saveObjects };
}
