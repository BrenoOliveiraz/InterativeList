-- Policies do bucket "Produtos" (fotos dos itens do InterativeList).
-- Rode no Supabase: SQL Editor > New query > cole tudo > Run.
--
-- O login do app é feito no Firebase, então para o Supabase as requisições chegam
-- como "anon". O bucket é público: abrir uma foto pela URL não precisa de policy.
-- Caminho dos arquivos: <uid-do-firebase>/<listId>/<itemId>-<timestamp>.jpg
--
-- O app precisa:
--   - ENVIAR fotos (insert);
--   - APAGAR fotos trocadas, de itens removidos e de contas excluídas (delete).
--     A exclusão de conta é exigência do Google Play, e as fotos fazem parte dos dados.
--     No Supabase, apagar pela API exige DELETE *e* SELECT, por isso a policy de SELECT
--     fica (não clique em "Remove policy" no aviso amarelo). Ela permite listar o bucket,
--     mas os nomes são só uids e ids aleatórios, sem e-mail nem nome.

-- Enviar: só JPEG, só no bucket Produtos, só no formato de caminho do app.
drop policy if exists "interativelist_insert_fotos" on storage.objects;
create policy "interativelist_insert_fotos"
on storage.objects for insert
to anon, authenticated
with check (
  bucket_id = 'Produtos'
  and lower(storage.extension(name)) = 'jpg'
  and array_length(storage.foldername(name), 1) = 2
);

-- Ler metadados (necessário para apagar).
drop policy if exists "interativelist_select_fotos" on storage.objects;
create policy "interativelist_select_fotos"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'Produtos');

-- Apagar.
drop policy if exists "interativelist_delete_fotos" on storage.objects;
create policy "interativelist_delete_fotos"
on storage.objects for delete
to anon, authenticated
using (bucket_id = 'Produtos');

-- Depois de rodar, confira em Storage > Policies e apague policies antigas duplicadas
-- (as 4 que já existiam), deixando só estas três.
