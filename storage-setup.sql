-- Storage bucket setup for bill images
-- Run these commands in Supabase SQL Editor or via the Dashboard

-- Create storage bucket for bill images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('bill-images', 'bill-images', true);

-- Create storage policy to allow public access for demo
-- In production, you'd want more restrictive policies
CREATE POLICY "Allow public access to bill images" ON storage.objects
FOR ALL USING (bucket_id = 'bill-images');

-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads to bill images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'bill-images');

-- Allow authenticated users to update files
CREATE POLICY "Allow authenticated updates to bill images" ON storage.objects
FOR UPDATE USING (bucket_id = 'bill-images');

-- Allow authenticated users to delete files
CREATE POLICY "Allow authenticated deletes from bill images" ON storage.objects
FOR DELETE USING (bucket_id = 'bill-images');

