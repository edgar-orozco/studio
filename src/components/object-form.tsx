"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ImageIcon } from 'lucide-react';
import TagInput from './tag-input';
import Image from 'next/image';

const formSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres.").max(50),
  description: z.string().min(5, "La descripción es muy corta.").max(500),
  tags: z.array(z.string()).min(1, "Por favor agrega al menos una etiqueta."),
  imageBase64: z.string().min(1, "Por favor captura una imagen."),
});

type FormValues = z.infer<typeof formSchema>;

interface ObjectFormProps {
  onSave: (data: Omit<FormValues, 'id' | 'createdAt' | 'subObjects'>) => void;
  isSubObjectForm?: boolean;
}

export default function ObjectForm({ onSave, isSubObjectForm = false }: ObjectFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      tags: [],
      imageBase64: '',
    },
  });

  const handleImageCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        form.setValue('imageBase64', base64String);
        form.trigger('imageBase64');
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (values: FormValues) => {
    onSave(values);
    form.reset();
    setImagePreview(null);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
        <FormField
          control={form.control}
          name="imageBase64"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Foto del {isSubObjectForm ? 'Sub-objeto' : 'Objeto'}</FormLabel>
              <FormControl>
                <div className="relative w-full h-48 border-2 border-dashed rounded-lg flex justify-center items-center text-muted-foreground hover:border-primary transition-colors bg-muted/50">
                  {imagePreview ? (
                    <Image src={imagePreview} alt="Vista previa del objeto" fill className="object-contain rounded-lg p-1" />
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="mx-auto h-12 w-12" />
                      <p>Haz clic para subir o tomar una foto</p>
                    </div>
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleImageCapture}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre del {isSubObjectForm ? 'Sub-objeto' : 'Objeto'}</FormLabel>
              <FormControl>
                <Input placeholder={isSubObjectForm ? "ej. Ropa de Invierno" : "ej. Mi Taza Favorita"} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción</FormLabel>
              <FormControl>
                <Textarea placeholder={isSubObjectForm ? "Describe el artículo." : "Describe el objeto y dónde lo guardas usualmente."} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Etiquetas</FormLabel>
              <FormControl>
                <TagInput value={field.value} onChange={field.onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          Guardar {isSubObjectForm ? 'Sub-objeto' : 'Objeto'}
        </Button>
      </form>
    </Form>
  );
}
