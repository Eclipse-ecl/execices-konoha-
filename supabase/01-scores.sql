-- =====================================================================
-- Section médicale de Konoha : exercices pratiques
-- Scores, records et progression. À coller dans Supabase > SQL Editor.
-- Le script peut être relancé sans rien perdre.
--
-- À activer une fois : Authentication > Sign In / Providers > Anonymous sign-ins.
-- Chaque navigateur reçoit alors un compte anonyme : ni mot de passe, ni e-mail.
-- =====================================================================

-- ---------- missions ----------
create table if not exists public.missions (
  numero      smallint primary key check (numero between 1 and 11),
  titre       text not null,
  kanji       text not null,
  palier      text not null check (palier in ('apprenti-infirmier', 'infirmier-medecin')),
  difficulte  char(1) not null check (difficulte in ('D', 'C', 'B', 'A', 'S')),
  cours       text not null
);

insert into public.missions (numero, titre, kanji, palier, difficulte, cours) values
  (1,  'Le flux perturbé',               '流', 'apprenti-infirmier', 'C', 'Cours I.1'),
  (2,  'Préparer la salle',              '清', 'apprenti-infirmier', 'D', 'Cours I.2'),
  (3,  'Poser le diagnostic',            '診', 'apprenti-infirmier', 'C', 'Cours I.3'),
  (4,  'Stabiliser une urgence',         '急', 'apprenti-infirmier', 'B', 'Cours I.4'),
  (5,  'La prise de sang',               '血', 'apprenti-infirmier', 'C', 'Prise de sang'),
  (6,  'Nuit au laboratoire',            '検', 'apprenti-infirmier', 'C', 'Prise de sang'),
  (7,  'La banque du sang',              '輸', 'apprenti-infirmier', 'B', 'Prise de sang'),
  (8,  'L''éclat de kunai',              '刀', 'infirmier-medecin',  'A', 'Cours 2.1'),
  (9,  'Kaiseki Kenshin',                '球', 'infirmier-medecin',  'B', 'Cours 2.2'),
  (10, 'Calmer la douleur',              '痛', 'infirmier-medecin',  'B', 'Cours 2.3'),
  (11, 'Le triage',                      '選', 'infirmier-medecin',  'S', 'Cours 2.4')
on conflict (numero) do update set
  titre = excluded.titre, kanji = excluded.kanji, palier = excluded.palier,
  difficulte = excluded.difficulte, cours = excluded.cours;

-- ---------- joueurs ----------
create table if not exists public.joueurs (
  id       uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  pseudo   text not null default 'Soignant' check (char_length(btrim(pseudo)) between 2 and 32),
  cree_le  timestamptz not null default now()
);

-- ---------- parties : une ligne par essai, réussi ou non ----------
create table if not exists public.parties (
  id         bigint generated always as identity primary key,
  joueur     uuid not null default auth.uid() references public.joueurs (id) on delete cascade,
  mission    smallint not null references public.missions (numero),
  mode       text not null default 'normal' check (mode in ('normal', 'expert')),
  reussi     boolean not null,
  rang       char(1) check (rang in ('D', 'C', 'B', 'A', 'S')),
  score      integer not null check (score between 0 and 1000),
  temps_ms   integer not null check (temps_ms between 0 and 1800000),
  combo_max  smallint not null default 0 check (combo_max between 0 and 999),
  erreurs    jsonb not null default '[]'::jsonb check (jsonb_typeof(erreurs) = 'array' and pg_column_size(erreurs) < 4096),
  jouee_le   timestamptz not null default now(),
  constraint rang_si_reussi check (reussi = (rang is not null))
);
create index if not exists parties_joueur_idx on public.parties (joueur, mission, mode, score desc);
create index if not exists parties_classement_idx on public.parties (mission, mode, score desc, temps_ms) where reussi;

-- ---------- sécurité : chacun ne lit et n'écrit que ses propres parties ----------
alter table public.missions enable row level security;
alter table public.joueurs  enable row level security;
alter table public.parties  enable row level security;

drop policy if exists "missions lisibles" on public.missions;
create policy "missions lisibles" on public.missions for select to anon, authenticated using (true);

drop policy if exists "lire son profil" on public.joueurs;
create policy "lire son profil" on public.joueurs for select to authenticated using (id = (select auth.uid()));
drop policy if exists "créer son profil" on public.joueurs;
create policy "créer son profil" on public.joueurs for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists "changer son pseudo" on public.joueurs;
create policy "changer son pseudo" on public.joueurs for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "lire ses parties" on public.parties;
create policy "lire ses parties" on public.parties for select to authenticated using (joueur = (select auth.uid()));
-- aucune règle d'insertion directe : tout passe par enregistrer_partie()

-- ---------- le mode expert exige un rang A ou S en normal ----------
create or replace function public.expert_debloque(p_mission smallint)
returns boolean language sql stable security invoker set search_path = '' as $$
  select exists (select 1 from public.parties
                 where joueur = (select auth.uid()) and mission = p_mission and mode = 'normal' and rang in ('A', 'S'));
$$;

-- ---------- enregistrer une partie ----------
-- Le rang est recalculé ici depuis le score : le navigateur ne peut pas s'attribuer un S.
create or replace function public.enregistrer_partie(
  p_mission smallint, p_mode text, p_reussi boolean, p_score integer, p_temps_ms integer, p_combo_max smallint, p_erreurs jsonb default '[]'::jsonb)
returns public.parties language plpgsql security definer set search_path = '' as $$
declare
  moi uuid := auth.uid();
  ligne public.parties;
begin
  if moi is null then raise exception 'Connexion requise' using errcode = '28000'; end if;
  if p_mode = 'expert' and not exists (select 1 from public.parties where joueur = moi and mission = p_mission and mode = 'normal' and rang in ('A', 'S')) then
    raise exception 'Mode expert verrouillé' using errcode = '42501';
  end if;
  insert into public.joueurs (id) values (moi) on conflict (id) do nothing;
  insert into public.parties (joueur, mission, mode, reussi, rang, score, temps_ms, combo_max, erreurs)
  values (moi, p_mission, p_mode, p_reussi,
          case when not p_reussi then null when p_score >= 920 then 'S' when p_score >= 800 then 'A' when p_score >= 650 then 'B' when p_score >= 480 then 'C' else 'D' end,
          p_score, p_temps_ms, p_combo_max, coalesce(p_erreurs, '[]'::jsonb))
  returning * into ligne;
  return ligne;
end $$;

-- ---------- mes records ----------
create or replace view public.mes_records with (security_invoker = true) as
  select distinct on (mission, mode) mission, mode, rang, score, temps_ms, combo_max, jouee_le
  from public.parties where reussi and joueur = (select auth.uid())
  order by mission, mode, score desc, temps_ms;

-- ---------- classement : meilleur score de chacun, sans identifiant ----------
create or replace function public.classement(p_mission smallint, p_mode text default 'normal', p_limite integer default 20)
returns table (place bigint, pseudo text, rang char(1), score integer, temps_ms integer)
language sql stable security definer set search_path = '' as $$
  with meilleur as (
    select distinct on (p.joueur) p.joueur, p.rang, p.score, p.temps_ms
    from public.parties p where p.reussi and p.mission = p_mission and p.mode = p_mode
    order by p.joueur, p.score desc, p.temps_ms)
  select row_number() over (order by m.score desc, m.temps_ms), j.pseudo, m.rang, m.score, m.temps_ms
  from meilleur m join public.joueurs j on j.id = m.joueur
  order by m.score desc, m.temps_ms limit least(greatest(p_limite, 1), 100);
$$;

-- ---------- droits ----------
revoke all on public.missions, public.joueurs, public.parties, public.mes_records from anon, authenticated;
grant select on public.missions to anon, authenticated;
grant select, insert, update (pseudo) on public.joueurs to authenticated;
grant select on public.parties, public.mes_records to authenticated;
revoke execute on function public.enregistrer_partie(smallint, text, boolean, integer, integer, smallint, jsonb), public.classement(smallint, text, integer), public.expert_debloque(smallint) from public, anon;
grant execute on function public.enregistrer_partie(smallint, text, boolean, integer, integer, smallint, jsonb), public.classement(smallint, text, integer), public.expert_debloque(smallint) to authenticated;
