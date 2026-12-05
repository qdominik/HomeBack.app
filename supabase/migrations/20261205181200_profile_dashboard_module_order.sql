-- UI-05: Personalizacja kolejności kart Dashboardu.
--
-- Rozszerza istniejącą tabelę profile_dashboard_preferences o module_order.
-- Preferencje pozostają per użytkownik (profil), nie per gospodarstwo.
-- Pusta tablica lub brak zapisu oznacza domyślną kolejność z rejestru modułów.
-- RLS bez zmian: select/insert/update tylko dla profil_id = auth.uid().

alter table public.profile_dashboard_preferences
  add column if not exists module_order text[] not null default '{}'::text[];

comment on column public.profile_dashboard_preferences.module_order is
  'Ordered list of known dashboard module keys for this profile. Empty means registry default order. Unknown keys are ignored by the application.';
