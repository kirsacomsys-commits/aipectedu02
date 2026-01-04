import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();

  const uploadFile = async (file: File, bucket: string, path?: string): Promise<string | null> => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to upload files.',
        variant: 'destructive'
      });
      return null;
    }

    setUploading(true);
    setProgress(0);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = path ? `${user.id}/${path}/${fileName}` : `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      setProgress(100);
      return filePath;
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to upload file',
        variant: 'destructive'
      });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const getPublicUrl = (bucket: string, path: string): string => {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };

  const getSignedUrl = async (bucket: string, path: string, expiresIn: number = 3600): Promise<string | null> => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to get file URL',
        variant: 'destructive'
      });
      return null;
    }

    return data.signedUrl;
  };

  const deleteFile = async (bucket: string, path: string): Promise<boolean> => {
    const { error } = await supabase.storage.from(bucket).remove([path]);

    if (error) {
      toast({
        title: 'Delete Failed',
        description: error.message || 'Failed to delete file',
        variant: 'destructive'
      });
      return false;
    }

    return true;
  };

  return {
    uploadFile,
    getPublicUrl,
    getSignedUrl,
    deleteFile,
    uploading,
    progress
  };
}
