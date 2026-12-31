-- =====================================================================
-- Section médicale de Konoha : exercices pratiques
-- Scores, records, classement et mode expert.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans rien perdre.
--
-- Tout commence par « exo_ » : aucune table déjà présente n'est touchée,
-- registre médical compris.
--
-- Rien à activer dans Authentication. Surtout, ne pas activer les connexions
-- anonymes pour ce jeu : tout visiteur deviendrait « authenticated » et
-- pourrait lire ce que le registre réserve aux membres connectés.
-- À la place, chaque navigateur tire au hasard une clé secrète ; la base
-- n'en garde qu'une empreinte.
-- =====================================================================
begin;

-- ---------- les exercices (même liste que js/catalogue.js) ----------
create table if not exists public.exo_exercices (
  id          text primary key check (id ~ '^[a-z]{3,20}$'),
  ordre       smallint not null,
  groupe      text not null check (groupe in ('urgence', 'bloc', 'soin', 'labo', 'chakra')),
  kanji       text not null,
  difficulte  text not null check (difficulte in ('D', 'C', 'B', 'A', 'S')),
  nom         text not null
);

insert into public.exo_exercices (id, ordre, groupe, kanji, difficulte, nom) values
  ('compression',    1, 'urgence', '止', 'C', 'Arrêter l’hémorragie'),
  ('voies',          2, 'urgence', '息', 'B', 'Dégager la gorge'),
  ('massage',        3, 'urgence', '心', 'B', 'Massage cardiaque'),
  ('garrot',         4, 'urgence', '縛', 'C', 'Poser un garrot'),
  ('fracture',       5, 'urgence', '骨', 'B', 'Réaligner l’os'),
  ('bandage',        6, 'urgence', '包', 'C', 'Bandage à la bonne tension'),
  ('incision',       7, 'bloc',    '切', 'B', 'Inciser au scalpel'),
  ('ecarteur',       8, 'bloc',    '開', 'B', 'Poser l’écarteur'),
  ('eclat',          9, 'bloc',    '摘', 'A', 'Retirer l’éclat de kunai'),
  ('tissus',        10, 'bloc',    '鋏', 'A', 'Couper les tissus morts'),
  ('suture',        11, 'bloc',    '縫', 'B', 'Points de suture'),
  ('plateau',       12, 'soin',    '整', 'D', 'Préparer le plateau'),
  ('nettoyage',     13, 'soin',    '浄', 'D', 'Nettoyer une plaie'),
  ('prise',         14, 'soin',    '採', 'B', 'Prise de sang'),
  ('injection',     15, 'soin',    '針', 'B', 'Doser l’injection'),
  ('douleur',       16, 'soin',    '痛', 'B', 'Calmer la douleur'),
  ('centrifugeuse', 17, 'labo',    '遠', 'C', 'La centrifugeuse'),
  ('groupes',       18, 'labo',    '型', 'B', 'Groupes sanguins'),
  ('banque',        19, 'labo',    '輸', 'A', 'La banque du sang'),
  ('flux',          20, 'chakra',  '流', 'B', 'Le flux perturbé'),
  ('kaiseki',       21, 'chakra',  '解', 'A', 'Kaiseki Kenshin'),
  ('loupe',         22, 'chakra',  '診', 'B', 'Lire les signes'),
  ('triage',        23, 'chakra',  '選', 'S', 'Triage de guerre'),
  ('chakra',        24, 'chakra',  '癒', 'C', 'Main curative')
on conflict (id) do update set
  ordre = excluded.ordre, groupe = excluded.groupe, kanji = excluded.kanji,
  difficulte = excluded.difficulte, nom = excluded.nom;

-- ---------- les soignants : un par navigateur ----------
create table if not exists public.exo_soignants (
  id         bigint generated always as identity primary key,
  empreinte  text not null unique check (empreinte ~ '^[0-9a-f]{64}$'),
  pseudo     text not null default 'Soignant' check (char_length(btrim(pseudo)) between 2 and 32),
  cree_le    timestamptz not null default now()
);

-- ---------- une ligne par essai, réussi ou non ----------
create table if not exists public.exo_parties (
  id         bigint generated always as identity primary key,
  soignant   bigint not null references public.exo_soignants (id) on delete cascade,
  exercice   text not null references public.exo_exercices (id),
  mode       text not null default 'normal' check (mode in ('normal', 'expert')),
  reussi     boolean not null,
  rang       text check (rang in ('D', 'C', 'B', 'A', 'S')),
  score      integer not null check (score between 0 and 1000),
  temps_ms   integer not null check (temps_ms between 0 and 1800000),
  combo_max  integer not null default 0 check (combo_max between 0 and 999),
  erreurs    jsonb not null default '[]'::jsonb check (jsonb_typeof(erreurs) = 'array' and pg_column_size(erreurs) < 4096),
  jouee_le   timestamptz not null default now(),
  constraint exo_rang_si_reussi check (reussi = (rang is not null))
);
create index if not exists exo_parties_soignant_idx on public.exo_parties (soignant, exercice, mode, score desc);
create index if not exists exo_parties_jour_idx on public.exo_parties (soignant, jouee_le);
create index if not exists exo_parties_classement_idx on public.exo_parties (exercice, mode, score desc, temps_ms) where reussi;

-- ---------- sécurité : tables fermées, tout passe par les fonctions ----------
alter table public.exo_exercices enable row level security;
alter table public.exo_soignants enable row level security;
alter table public.exo_parties   enable row level security;

drop policy if exists "exercices lisibles" on public.exo_exercices;
create policy "exercices lisibles" on public.exo_exercices for select to anon, authenticated using (true);

revoke all on public.exo_exercices, public.exo_soignants, public.exo_parties from public, anon, authenticated;
grant select on public.exo_exercices to anon, authenticated;

-- ---------- retrouver un soignant par sa clé (fonction interne) ----------
create or replace function public.exo_soignant(p_cle uuid)
returns bigint language sql stable security definer set search_path = '' as $$
  select id from public.exo_soignants where empreinte = encode(sha256(convert_to(p_cle::text, 'UTF8')), 'hex');
$$;

-- ---------- enregistrer une partie ----------
-- Le rang est recalculé ici à partir du score, avec les mêmes seuils que js/scores.js.
create or replace function public.exo_enregistrer(
  p_cle uuid, p_exercice text, p_mode text, p_reussi boolean, p_score integer, p_temps_ms integer,
  p_combo_max integer default 0, p_erreurs jsonb default '[]'::jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  moi bigint;
  le_rang text;
begin
  if p_cle is null then raise exception 'Clé manquante' using errcode = '22004'; end if;
  moi := public.exo_soignant(p_cle);
  if p_mode = 'expert' and not exists (
    select 1 from public.exo_parties where soignant = moi and exercice = p_exercice and mode = 'normal' and rang in ('A', 'S')) then
    raise exception 'Mode expert verrouillé' using errcode = '42501';
  end if;
  if moi is null then
    insert into public.exo_soignants (empreinte) values (encode(sha256(convert_to(p_cle::text, 'UTF8')), 'hex'))
    on conflict (empreinte) do update set empreinte = excluded.empreinte returning id into moi;
  elsif (select count(*) from public.exo_parties where soignant = moi and jouee_le > now() - interval '1 day') >= 1000 then
    raise exception 'Trop de parties aujourd''hui' using errcode = '54000';
  end if;
  le_rang := case when not p_reussi then null when p_score >= 920 then 'S' when p_score >= 800 then 'A'
                  when p_score >= 650 then 'B' when p_score >= 480 then 'C' else 'D' end;
  insert into public.exo_parties (soignant, exercice, mode, reussi, rang, score, temps_ms, combo_max, erreurs)
  values (moi, p_exercice, p_mode, p_reussi, le_rang, p_score, p_temps_ms, p_combo_max, coalesce(p_erreurs, '[]'::jsonb));
  return le_rang;
end $$;

-- ---------- mes records ----------
create or replace function public.exo_mes_records(p_cle uuid)
returns table (exercice text, mode text, rang text, score integer, temps_ms integer, combo_max integer, jouee_le timestamptz)
language sql stable security definer set search_path = '' as $$
  select distinct on (p.exercice, p.mode) p.exercice, p.mode, p.rang, p.score, p.temps_ms, p.combo_max, p.jouee_le
  from public.exo_parties p where p.reussi and p.soignant = public.exo_soignant(p_cle)
  order by p.exercice, p.mode, p.score desc, p.temps_ms;
$$;

-- ---------- choisir son pseudo pour le classement ----------
create or replace function public.exo_pseudo(p_cle uuid, p_pseudo text)
returns void language sql security definer set search_path = '' as $$
  update public.exo_soignants set pseudo = btrim(p_pseudo) where id = public.exo_soignant(p_cle);
$$;

-- ---------- classement : le meilleur score de chacun, sans identifiant ----------
create or replace function public.exo_classement(p_exercice text, p_mode text default 'normal', p_limite integer default 20)
returns table (place bigint, pseudo text, rang text, score integer, temps_ms integer)
language sql stable security definer set search_path = '' as $$
  with meilleur as (
    select distinct on (p.soignant) p.soignant, p.rang, p.score, p.temps_ms
    from public.exo_parties p where p.reussi and p.exercice = p_exercice and p.mode = p_mode
    order by p.soignant, p.score desc, p.temps_ms)
  select row_number() over (order by m.score desc, m.temps_ms), s.pseudo, m.rang, m.score, m.temps_ms
  from meilleur m join public.exo_soignants s on s.id = m.soignant
  order by m.score desc, m.temps_ms limit least(greatest(p_limite, 1), 100);
$$;

-- ---------- droits ----------
revoke execute on function
  public.exo_soignant(uuid), public.exo_enregistrer(uuid, text, text, boolean, integer, integer, integer, jsonb),
  public.exo_mes_records(uuid), public.exo_pseudo(uuid, text), public.exo_classement(text, text, integer)
  from public, anon, authenticated;
grant execute on function
  public.exo_enregistrer(uuid, text, text, boolean, integer, integer, integer, jsonb),
  public.exo_mes_records(uuid), public.exo_pseudo(uuid, text), public.exo_classement(text, text, integer)
  to anon, authenticated;

commit;
