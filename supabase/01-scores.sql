-- =====================================================================
-- Section médicale de Konoha : exercices pratiques
-- Joueurs, scores, classement, mode expert et gérance.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans rien perdre.
--
-- Tout commence par « exo_ » : aucune autre table du projet n'est touchée.
--
-- Rien à activer dans Authentication. Ne pas activer les connexions anonymes
-- pour ce jeu, il n'en a pas besoin : chaque navigateur tire au hasard une clé
-- secrète, et la base n'en garde qu'une empreinte.
--
-- Code de la page Gérance : après l'installation, lancer une fois
--   select public.exo_gerance_definir('ton code, 10 caractères au moins');
-- Il se change ensuite depuis la page. Ne jamais l'écrire dans un fichier du site.
-- =====================================================================
begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- les exercices (même liste que js/catalogue.js) ----------
create table if not exists public.exo_exercices (
  id          text primary key check (id ~ '^[a-z]{3,20}$'),
  ordre       smallint not null,
  groupe      text not null check (groupe in ('urgence', 'bloc', 'soin', 'labo', 'chakra', 'cas', 'multi')),
  kanji       text not null,
  difficulte  text not null check (difficulte in ('D', 'C', 'B', 'A', 'S')),
  nom         text not null
);

-- une base installée avant les mises en situation reçoit les deux nouveaux groupes
alter table public.exo_exercices drop constraint if exists exo_exercices_groupe_check;
alter table public.exo_exercices add constraint exo_exercices_groupe_check check (groupe in ('urgence', 'bloc', 'soin', 'labo', 'chakra', 'cas', 'multi'));

insert into public.exo_exercices (id, ordre, groupe, kanji, difficulte, nom) values
  ('compression',    1, 'urgence', '止', 'C', 'Arrêter l''hémorragie'),
  ('voies',          2, 'urgence', '息', 'B', 'Dégager la gorge'),
  ('massage',        3, 'urgence', '心', 'B', 'Massage cardiaque'),
  ('garrot',         4, 'urgence', '縛', 'C', 'Poser un garrot'),
  ('fracture',       5, 'urgence', '骨', 'B', 'Réaligner l''os'),
  ('bandage',        6, 'urgence', '包', 'C', 'Bandage à la bonne tension'),
  ('incision',       7, 'bloc',    '切', 'B', 'Inciser au scalpel'),
  ('ecarteur',       8, 'bloc',    '開', 'B', 'Poser l''écarteur'),
  ('eclat',          9, 'bloc',    '摘', 'A', 'Retirer l''éclat de kunai'),
  ('tissus',        10, 'bloc',    '鋏', 'A', 'Couper les tissus morts'),
  ('suture',        11, 'bloc',    '縫', 'B', 'Points de suture'),
  ('plateau',       12, 'soin',    '整', 'D', 'Préparer le plateau'),
  ('nettoyage',     13, 'soin',    '浄', 'D', 'Nettoyer une plaie'),
  ('prise',         14, 'soin',    '採', 'B', 'Prise de sang'),
  ('injection',     15, 'soin',    '針', 'B', 'Doser l''injection'),
  ('douleur',       16, 'soin',    '痛', 'B', 'Calmer la douleur'),
  ('centrifugeuse', 17, 'labo',    '遠', 'C', 'La centrifugeuse'),
  ('groupes',       18, 'labo',    '型', 'B', 'Groupes sanguins'),
  ('banque',        19, 'labo',    '輸', 'A', 'La banque du sang'),
  ('flux',          20, 'chakra',  '流', 'B', 'Le flux perturbé'),
  ('kaiseki',       21, 'chakra',  '解', 'A', 'Kaiseki Kenshin'),
  ('loupe',         22, 'chakra',  '診', 'B', 'Lire les signes'),
  ('triage',        23, 'chakra',  '選', 'S', 'Triage de guerre'),
  ('chakra',        24, 'chakra',  '癒', 'C', 'Main curative'),
  ('poumon',        25, 'cas',    '肺', 'A', 'La lame dans le poumon'),
  ('ventre',        26, 'cas',    '腹', 'A', 'L''hémorragie interne'),
  ('tibia',         27, 'cas',    '折', 'B', 'La fracture ouverte'),
  ('artere',        28, 'cas',    '脈', 'B', 'L''artère du bras'),
  ('dos',           29, 'cas',    '背', 'A', 'Le dos brisé'),
  ('noyade',        30, 'cas',    '溺', 'B', 'Le noyé'),
  ('epuise',        31, 'cas',    '尽', 'B', 'Le chakra à sec'),
  ('infection',     32, 'cas',    '膿', 'B', 'La plaie infectée'),
  ('chute',         33, 'multi',  '落', 'A', 'La chute de la falaise'),
  ('venin',         34, 'multi',  '毒', 'A', 'L''arme empoisonnée'),
  ('katon',         35, 'multi',  '炎', 'A', 'Le souffle de feu'),
  ('raiton',        36, 'multi',  '雷', 'A', 'Le foudroyé'),
  ('parchemin',     37, 'multi',  '爆', 'A', 'Le parchemin explosif'),
  ('guerre',        38, 'multi',  '戦', 'S', 'Retour du front')
on conflict (id) do update set
  ordre = excluded.ordre, groupe = excluded.groupe, kanji = excluded.kanji,
  difficulte = excluded.difficulte, nom = excluded.nom;

-- ---------- les soignants : prénom et nom obligatoires ----------
create table if not exists public.exo_soignants (
  id       bigint generated always as identity primary key,
  prenom   text not null check (prenom ~ '^[[:alpha:]][[:alpha:]'' -]{1,23}$'),
  nom      text not null check (nom ~ '^[[:alpha:]][[:alpha:]'' -]{1,23}$'),
  cree_le  timestamptz not null default now()
);
create index if not exists exo_soignants_jour_idx on public.exo_soignants (cree_le);

-- ---------- les navigateurs d'un soignant (PC, téléphone) ----------
create table if not exists public.exo_appareils (
  empreinte  text primary key check (empreinte ~ '^[0-9a-f]{64}$'),
  soignant   bigint not null references public.exo_soignants (id) on delete cascade,
  ajoute_le  timestamptz not null default now()
);
create index if not exists exo_appareils_soignant_idx on public.exo_appareils (soignant);

-- ---------- une ligne par essai, réussi ou non ----------
create table if not exists public.exo_parties (
  id         bigint generated always as identity primary key,
  jeton      uuid not null unique,
  soignant   bigint not null references public.exo_soignants (id) on delete cascade,
  exercice   text not null references public.exo_exercices (id),
  mode       text not null default 'normal' check (mode in ('normal', 'expert')),
  reussi     boolean not null,
  rang       text check (rang in ('D', 'C', 'B', 'A', 'S')),
  score      integer not null check (score between 0 and 1000),
  temps_ms   integer not null check (temps_ms between 0 and 1800000),
  combo_max  integer not null default 0 check (combo_max between 0 and 999),
  erreurs    text[] not null default '{}' check (cardinality(erreurs) <= 12),
  jouee_le   timestamptz not null default now(),
  constraint exo_rang_si_reussi check (reussi = (rang is not null))
);
create index if not exists exo_parties_soignant_idx on public.exo_parties (soignant, exercice, mode, score desc);
create index if not exists exo_parties_jour_idx on public.exo_parties (soignant, jouee_le desc);
create index if not exists exo_parties_classement_idx on public.exo_parties (exercice, mode, score desc, temps_ms) where reussi;

-- ---------- mise à niveau d'une première installation (sans noms) : rien n'est perdu ----------
-- L'ancienne clé de chaque joueur reste valable : son vrai nom remplace « Joueur Sans nom »
-- dès qu'il l'entre dans le jeu, et ses parties le suivent.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'exo_soignants' and column_name = 'empreinte') then
    insert into public.exo_appareils (empreinte, soignant, ajoute_le) select empreinte, id, cree_le from public.exo_soignants;
    alter table public.exo_soignants
      add column prenom text not null default 'Joueur' check (prenom ~ '^[[:alpha:]][[:alpha:]'' -]{1,23}$'),
      add column nom text not null default 'Sans nom' check (nom ~ '^[[:alpha:]][[:alpha:]'' -]{1,23}$');
    alter table public.exo_soignants alter column prenom drop default, alter column nom drop default, drop column empreinte, drop column pseudo;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'exo_parties' and column_name = 'jeton') then
    alter table public.exo_parties add column jeton uuid not null unique default gen_random_uuid(), add column codes text[] not null default '{}';
    update public.exo_parties set codes = array(select e from jsonb_array_elements_text(erreurs) e limit 12);
    alter table public.exo_parties drop column erreurs;
    alter table public.exo_parties rename column codes to erreurs;
    alter table public.exo_parties alter column jeton drop default, add check (cardinality(erreurs) <= 12);
    drop function if exists public.exo_classement(text, text, integer), public.exo_pseudo(uuid, text), public.exo_mes_records(uuid),
      public.exo_enregistrer(uuid, text, text, boolean, integer, integer, integer, jsonb);
  end if;
end $$;

-- ---------- un nom = une seule personne, quel que soit l'appareil ----------
-- Majuscules, accents, espaces et ordre ne comptent pas : « Éloïse D'Aramé » = « darame eloise ».
create or replace function public.exo_cle_nom(p_prenom text, p_nom text)
returns text language sql immutable set search_path = '' as $$
  select least(m.a, m.b) || ' ' || greatest(m.a, m.b)
  from (select regexp_replace(normalize(lower(p_prenom), NFD), '[\u0300-\u036f'' -]', '', 'g') collate "C" as a,
               regexp_replace(normalize(lower(p_nom), NFD), '[\u0300-\u036f'' -]', '', 'g') collate "C" as b) m;
$$;

-- les fiches déjà en double sont réunies sur la plus ancienne : tentatives et appareils la rejoignent
do $$
declare d record;
begin
  for d in select s.id, min(s.id) over (partition by public.exo_cle_nom(s.prenom, s.nom)) as garde
           from public.exo_soignants s where not (s.prenom = 'Joueur' and s.nom = 'Sans nom') loop
    if d.id <> d.garde then
      update public.exo_parties set soignant = d.garde where soignant = d.id;
      update public.exo_appareils set soignant = d.garde where soignant = d.id;
      delete from public.exo_soignants where id = d.id;
    end if;
  end loop;
end $$;
create unique index if not exists exo_soignants_nom_idx on public.exo_soignants (public.exo_cle_nom(prenom, nom))
  where not (prenom = 'Joueur' and nom = 'Sans nom');

-- ---------- gérance : le code (chiffré), les accès ouverts, les essais ratés ----------
create table if not exists public.exo_gerance (
  seul       boolean primary key default true check (seul),
  code       text not null,
  change_le  timestamptz not null default now()
);
create table if not exists public.exo_gerance_acces (
  empreinte  text primary key,
  expire_le  timestamptz not null
);
create table if not exists public.exo_gerance_rates (
  id  bigint generated always as identity primary key,
  le  timestamptz not null default now()
);

-- ---------- sécurité : tables fermées, tout passe par les fonctions ----------
alter table public.exo_exercices     enable row level security;
alter table public.exo_soignants     enable row level security;
alter table public.exo_appareils     enable row level security;
alter table public.exo_parties       enable row level security;
alter table public.exo_gerance       enable row level security;
alter table public.exo_gerance_acces enable row level security;
alter table public.exo_gerance_rates enable row level security;

drop policy if exists "exercices lisibles" on public.exo_exercices;
create policy "exercices lisibles" on public.exo_exercices for select to anon, authenticated using (true);

revoke all on public.exo_exercices, public.exo_soignants, public.exo_appareils, public.exo_parties,
  public.exo_gerance, public.exo_gerance_acces, public.exo_gerance_rates from public, anon, authenticated;
grant select on public.exo_exercices to anon, authenticated;

-- ---------- petites fonctions internes ----------
create or replace function public.exo_empreinte(p_cle uuid)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(p_cle::text, 'UTF8')), 'hex');
$$;

create or replace function public.exo_soignant(p_cle uuid)
returns bigint language sql stable security definer set search_path = '' as $$
  select soignant from public.exo_appareils where empreinte = public.exo_empreinte(p_cle);
$$;

create or replace function public.exo_propre(p_texte text)
returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(translate(coalesce(p_texte, ''), '’', ''''), '\s+', ' ', 'g'));
$$;

-- points d'un rang : D 1, C 2, B 3, A 4, S 5. Un niveau tous les 12 points, 30 au plus (comme js/scores.js).
create or replace function public.exo_points(p_rang text)
returns integer language sql immutable set search_path = '' as $$
  select coalesce(position(p_rang in 'DCBAS'), 0);
$$;
create or replace function public.exo_niveau(p_points bigint)
returns integer language sql immutable set search_path = '' as $$
  select least(30, 1 + coalesce(p_points, 0) / 12)::integer;
$$;

-- ---------- donner son prénom et son nom (ou les corriger) ----------
-- Un nouvel appareil qui entre un nom déjà connu rejoint la fiche de cette personne.
create or replace function public.exo_inscrire(p_cle uuid, p_prenom text, p_nom text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  moi bigint;
  autre bigint;
  avant public.exo_soignants;
  pre text := public.exo_propre(p_prenom);
  fam text := public.exo_propre(p_nom);
begin
  if p_cle is null then raise exception 'Clé manquante' using errcode = '22004'; end if;
  if pre !~ '^[[:alpha:]][[:alpha:]'' -]{1,23}$' or fam !~ '^[[:alpha:]][[:alpha:]'' -]{1,23}$' then
    raise exception 'Prénom ou nom refusé' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(74207);
  moi := public.exo_soignant(p_cle);
  select s.id into autre from public.exo_soignants s
  where public.exo_cle_nom(s.prenom, s.nom) = public.exo_cle_nom(pre, fam) and not (s.prenom = 'Joueur' and s.nom = 'Sans nom') and s.id is distinct from moi;

  -- appareil déjà inscrit : il corrige son nom
  if moi is not null then
    select * into avant from public.exo_soignants where id = moi;
    if public.exo_cle_nom(avant.prenom, avant.nom) <> public.exo_cle_nom(pre, fam) and exists (
      select 1 from public.exo_appareils a join public.exo_appareils b on b.soignant = a.soignant and b.ajoute_le < a.ajoute_le
      where a.empreinte = public.exo_empreinte(p_cle)) then
      raise exception 'Ce nom sert aussi sur un autre appareil. Seule la gérance peut le corriger.' using errcode = 'EX003';
    end if;
    if autre is null then
      update public.exo_soignants set prenom = pre, nom = fam where id = moi and (prenom, nom) is distinct from (pre, fam);
      return moi;
    end if;
    -- le nouveau nom existe déjà : on le rejoint seulement si la fiche actuelle est vide ou n'a jamais eu de nom
    if not (avant.prenom = 'Joueur' and avant.nom = 'Sans nom') and exists (select 1 from public.exo_parties where soignant = moi) then
      raise exception 'Quelqu''un porte déjà ce nom. Pour jouer à ce nom, choisis « Changer de joueur ».' using errcode = 'EX003';
    end if;
    update public.exo_parties set soignant = autre where soignant = moi;
    update public.exo_appareils set soignant = autre where soignant = moi;
    delete from public.exo_soignants where id = moi;
    return autre;
  end if;

  -- nouvel appareil
  if (select count(*) from public.exo_appareils where ajoute_le > now() - interval '1 day') >= 300 then
    raise exception 'Trop de nouveaux appareils aujourd''hui' using errcode = '54000';
  end if;
  if autre is null then insert into public.exo_soignants (prenom, nom) values (pre, fam) returning id into autre; end if;
  insert into public.exo_appareils (empreinte, soignant) values (public.exo_empreinte(p_cle), autre);
  return autre;
end $$;

-- ---------- enregistrer une partie ----------
-- Refusée sans prénom ni nom. Le rang est recalculé ici, avec les mêmes seuils que js/scores.js.
-- p_jeton : une partie renvoyée après une coupure de réseau n'est comptée qu'une fois.
create or replace function public.exo_enregistrer(
  p_cle uuid, p_jeton uuid, p_exercice text, p_mode text, p_reussi boolean, p_score integer, p_temps_ms integer,
  p_combo_max integer default 0, p_erreurs text[] default '{}')
returns text language plpgsql security definer set search_path = '' as $$
declare
  moi bigint := public.exo_soignant(p_cle);
  le_rang text;
begin
  if moi is null then raise exception 'Prénom et nom manquants' using errcode = 'EX001'; end if;
  if p_mode = 'expert' and not exists (
    select 1 from public.exo_parties where soignant = moi and exercice = p_exercice and mode = 'normal' and rang in ('A', 'S')) then
    raise exception 'Mode expert verrouillé' using errcode = '42501';
  end if;
  if (select count(*) from public.exo_parties where soignant = moi and jouee_le > now() - interval '1 day') >= 1000 then
    raise exception 'Trop de parties aujourd''hui' using errcode = '54000';
  end if;
  le_rang := case when not p_reussi then null when p_score >= 920 then 'S' when p_score >= 800 then 'A'
                  when p_score >= 650 then 'B' when p_score >= 480 then 'C' else 'D' end;
  insert into public.exo_parties (jeton, soignant, exercice, mode, reussi, rang, score, temps_ms, combo_max, erreurs)
  values (p_jeton, moi, p_exercice, p_mode, p_reussi, le_rang, p_score, p_temps_ms, p_combo_max,
    array(select e from unnest(p_erreurs) e where e ~ '^[a-z]{1,16}$' limit 12))
  on conflict (jeton) do nothing;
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

-- ---------- bilan de chaque soignant (fonction interne) ----------
create or replace function public.exo_bilan()
returns table (soignant bigint, points bigint, niveau integer, total bigint, reussis bigint, experts bigint, rangs_s bigint,
  essais bigint, gagnes bigint, derniere timestamptz)
language sql stable security definer set search_path = '' as $$
  with meilleur as (
    select distinct on (p.soignant, p.exercice, p.mode) p.soignant, p.exercice, p.mode, p.rang, p.score
    from public.exo_parties p where p.reussi order by p.soignant, p.exercice, p.mode, p.score desc),
  acquis as (
    select m.soignant, sum(public.exo_points(m.rang)) as points, sum(m.score) as total, count(distinct m.exercice) as reussis,
      count(*) filter (where m.mode = 'expert') as experts, count(*) filter (where m.rang = 'S') as rangs_s
    from meilleur m group by m.soignant),
  joue as (
    select p.soignant, count(*) as essais, count(*) filter (where p.reussi) as gagnes, max(p.jouee_le) as derniere
    from public.exo_parties p group by p.soignant)
  select s.id, coalesce(a.points, 0), public.exo_niveau(a.points), coalesce(a.total, 0), coalesce(a.reussis, 0), coalesce(a.experts, 0),
    coalesce(a.rangs_s, 0), coalesce(j.essais, 0), coalesce(j.gagnes, 0), j.derniere
  from public.exo_soignants s left join acquis a on a.soignant = s.id left join joue j on j.soignant = s.id;
$$;

-- ---------- classement général ----------
create or replace function public.exo_classement_general(p_cle uuid default null)
returns table (place bigint, id bigint, prenom text, nom text, niveau integer, points bigint, reussis bigint, experts bigint, rangs_s bigint,
  essais bigint, gagnes bigint, derniere timestamptz, moi boolean)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by b.points desc, b.total desc), s.id, s.prenom, s.nom, b.niveau, b.points, b.reussis, b.experts, b.rangs_s,
    b.essais, b.gagnes, b.derniere, coalesce(s.id = public.exo_soignant(p_cle), false)
  from public.exo_bilan() b join public.exo_soignants s on s.id = b.soignant
  order by b.points desc, b.total desc, s.id limit 1000;
$$;

-- ---------- classement d'un exercice : le meilleur score de chacun ----------
create or replace function public.exo_classement(p_exercice text, p_mode text default 'normal', p_cle uuid default null)
returns table (place bigint, id bigint, prenom text, nom text, rang text, score integer, temps_ms integer, moi boolean)
language sql stable security definer set search_path = '' as $$
  with meilleur as (
    select distinct on (p.soignant) p.soignant, p.rang, p.score, p.temps_ms
    from public.exo_parties p where p.reussi and p.exercice = p_exercice and p.mode = p_mode
    order by p.soignant, p.score desc, p.temps_ms)
  select rank() over (order by m.score desc, m.temps_ms), s.id, s.prenom, s.nom, m.rang, m.score, m.temps_ms, coalesce(s.id = public.exo_soignant(p_cle), false)
  from meilleur m join public.exo_soignants s on s.id = m.soignant
  order by m.score desc, m.temps_ms limit 1000;
$$;

-- ---------- les réussites d'une personne, exercice par exercice ----------
create or replace function public.exo_fiche(p_id bigint)
returns table (exercice text, essais bigint, gagnes bigint, normal integer, expert integer, temps_ms integer)
language sql stable security definer set search_path = '' as $$
  select p.exercice, count(*), count(*) filter (where p.reussi), max(p.score) filter (where p.reussi and p.mode = 'normal'),
    max(p.score) filter (where p.reussi and p.mode = 'expert'), min(p.temps_ms) filter (where p.reussi)
  from public.exo_parties p where p.soignant = p_id group by p.exercice;
$$;

-- =====================================================================
-- Gérance
-- =====================================================================
-- définir le code depuis SQL Editor (jamais ouvert au site)
create or replace function public.exo_gerance_definir(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if char_length(coalesce(p_code, '')) < 10 then raise exception 'Le code doit avoir au moins 10 caractères' using errcode = '22023'; end if;
  if octet_length(p_code) > 72 then raise exception 'Code trop long' using errcode = '22023'; end if;
  insert into public.exo_gerance (seul, code) values (true, extensions.crypt(p_code, extensions.gen_salt('bf', 10)))
  on conflict (seul) do update set code = excluded.code, change_le = now();
  delete from public.exo_gerance_acces;
end $$;

-- ouvrir l'accès : rend un laissez-passer de 12 h, ou rien si le code est faux. 20 erreurs en 15 minutes bloquent les essais.
create or replace function public.exo_gerance_ouvrir(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  passe uuid := gen_random_uuid();
begin
  perform pg_advisory_xact_lock(74206);
  delete from public.exo_gerance_rates where le < now() - interval '15 minutes';
  if (select count(*) from public.exo_gerance_rates) >= 20 then raise exception 'Trop d''essais, attends 15 minutes' using errcode = '54000'; end if;
  if not exists (select 1 from public.exo_gerance g where g.code = extensions.crypt(coalesce(p_code, ''), g.code)) then
    insert into public.exo_gerance_rates default values;
    return null;
  end if;
  delete from public.exo_gerance_acces where expire_le < now();
  insert into public.exo_gerance_acces values (public.exo_empreinte(passe), now() + interval '12 hours');
  return passe;
end $$;

create or replace function public.exo_gerance_verifier(p_passe uuid)
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if p_passe is null or not exists (select 1 from public.exo_gerance_acces where empreinte = public.exo_empreinte(p_passe) and expire_le > now()) then
    raise exception 'Accès à la gérance expiré' using errcode = 'EX002';
  end if;
end $$;

create or replace function public.exo_gerance_fermer(p_passe uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.exo_gerance_acces where empreinte = public.exo_empreinte(p_passe);
$$;

create or replace function public.exo_gerance_liste(p_passe uuid)
returns table (id bigint, prenom text, nom text, cree_le timestamptz, niveau integer, points bigint, reussis bigint, experts bigint, rangs_s bigint,
  essais bigint, gagnes bigint, derniere timestamptz, appareils bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exo_gerance_verifier(p_passe);
  return query select s.id, s.prenom, s.nom, s.cree_le, b.niveau, b.points, b.reussis, b.experts, b.rangs_s, b.essais, b.gagnes, b.derniere,
    (select count(*) from public.exo_appareils a where a.soignant = s.id)
  from public.exo_bilan() b join public.exo_soignants s on s.id = b.soignant order by s.nom, s.prenom, s.id;
end $$;

drop function if exists public.exo_gerance_parties(uuid, bigint);
create function public.exo_gerance_parties(p_passe uuid, p_id bigint)
returns table (id bigint, jouee_le timestamptz, exercice text, mode text, reussi boolean, rang text, score integer, temps_ms integer, erreurs text[])
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exo_gerance_verifier(p_passe);
  return query select p.id, p.jouee_le, p.exercice, p.mode, p.reussi, p.rang, p.score, p.temps_ms, p.erreurs
  from public.exo_parties p where p.soignant = p_id order by p.jouee_le desc limit 200;
end $$;

-- supprimer des tentatives choisies ; le niveau et les records sont recalculés tout seuls
create or replace function public.exo_gerance_retirer(p_passe uuid, p_id bigint, p_parties bigint[])
returns integer language plpgsql security definer set search_path = '' as $$
declare
  n integer;
begin
  perform public.exo_gerance_verifier(p_passe);
  delete from public.exo_parties where soignant = p_id and id = any (p_parties);
  get diagnostics n = row_count;
  return n;
end $$;

-- ce que le groupe rate le plus
create or replace function public.exo_gerance_exercices(p_passe uuid)
returns table (exercice text, joueurs bigint, essais bigint, gagnes bigint, fautes jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exo_gerance_verifier(p_passe);
  return query
  with f as (
    select q.exercice, q.code, q.n, row_number() over (partition by q.exercice order by q.n desc, q.code) as r
    from (select p.exercice, e as code, count(*) as n from public.exo_parties p, unnest(p.erreurs) e group by p.exercice, e) q)
  select x.id, count(distinct p.soignant), count(p.id), count(p.id) filter (where p.reussi),
    coalesce((select jsonb_agg(jsonb_build_object('code', f.code, 'n', f.n) order by f.r) from f where f.exercice = x.id and f.r <= 3), '[]'::jsonb)
  from public.exo_exercices x left join public.exo_parties p on p.exercice = x.id group by x.id, x.ordre order by x.ordre;
end $$;

create or replace function public.exo_gerance_renommer(p_passe uuid, p_id bigint, p_prenom text, p_nom text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.exo_gerance_verifier(p_passe);
  if exists (select 1 from public.exo_soignants where id <> p_id and public.exo_cle_nom(prenom, nom) = public.exo_cle_nom(public.exo_propre(p_prenom), public.exo_propre(p_nom))) then
    raise exception 'Une autre fiche porte déjà ce nom. Utilise Réunir.' using errcode = 'EX003';
  end if;
  update public.exo_soignants set prenom = public.exo_propre(p_prenom), nom = public.exo_propre(p_nom) where id = p_id;
end $$;

-- une personne inscrite sous deux orthographes : tout passe sur la fiche gardée
create or replace function public.exo_gerance_reunir(p_passe uuid, p_garde bigint, p_retire bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.exo_gerance_verifier(p_passe);
  if p_garde = p_retire or (select count(*) from public.exo_soignants where id in (p_garde, p_retire)) <> 2 then
    raise exception 'Fiches introuvables' using errcode = '22023';
  end if;
  update public.exo_parties set soignant = p_garde where soignant = p_retire;
  update public.exo_appareils set soignant = p_garde where soignant = p_retire;
  delete from public.exo_soignants where id = p_retire;
end $$;

create or replace function public.exo_gerance_effacer(p_passe uuid, p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.exo_gerance_verifier(p_passe);
  delete from public.exo_parties where soignant = p_id;
end $$;

create or replace function public.exo_gerance_supprimer(p_passe uuid, p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.exo_gerance_verifier(p_passe);
  delete from public.exo_soignants where id = p_id;
end $$;

-- changer le code : l'ancien est redemandé, tous les autres accès sont fermés
create or replace function public.exo_gerance_code(p_passe uuid, p_ancien text, p_nouveau text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  passe uuid;
begin
  perform public.exo_gerance_verifier(p_passe);
  passe := public.exo_gerance_ouvrir(p_ancien);
  if passe is null then return null; end if;
  perform public.exo_gerance_definir(p_nouveau);
  return public.exo_gerance_ouvrir(p_nouveau);
end $$;

-- ---------- droits : tout est fermé, puis on ouvre ce que le site appelle ----------
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as nom, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'exo\_%' loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.nom);
    if f.proname in ('exo_inscrire', 'exo_enregistrer', 'exo_mes_records', 'exo_classement_general', 'exo_classement', 'exo_fiche',
      'exo_gerance_ouvrir', 'exo_gerance_fermer', 'exo_gerance_liste', 'exo_gerance_parties', 'exo_gerance_exercices',
      'exo_gerance_retirer', 'exo_gerance_renommer', 'exo_gerance_reunir', 'exo_gerance_effacer', 'exo_gerance_supprimer', 'exo_gerance_code') then
      execute format('grant execute on function %s to anon, authenticated', f.nom);
    end if;
  end loop;
end $$;

commit;
