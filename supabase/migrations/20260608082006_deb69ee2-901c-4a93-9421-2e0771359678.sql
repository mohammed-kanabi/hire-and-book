CREATE POLICY "Owner or admin delete threads"
ON public.support_threads
FOR DELETE
TO authenticated
USING (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Delete own messages or admin"
ON public.support_messages
FOR DELETE
TO authenticated
USING (sender_id = auth.uid() OR public.is_admin(auth.uid()));