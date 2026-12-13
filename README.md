# Personal Growth Dashboard
Static app, koi server ya build step nahi. `index.html` double-click karke bhi chalta hai.

## Deploy
- Netlify: https://app.netlify.com/drop par folder drag karo.
- GitHub Pages: files repo ke root me upload karo, phir Settings > Pages > Deploy from a branch > main.
- Vercel: repo import karo, framework "Other".

HTTPS par deploy hone ke baad phone me "Add to Home screen" se install ho jayega.

## Dhyan rakho
- Data sirf isi browser me rehta hai. More > Download backup se copy rakho.
- Reset password (SANDEEP) code me dikhta hai; ye security nahi, sirf galti se delete hone se bachav hai.
- Calories aur prices andaaze hain.

## Book bazaar (login wala, safe version)
Supabase SQL Editor me chalao. Number sirf login kiye hue users ko dikhta hai, listing lagane ke liye login zaroori hai, ek user ki max 5 listing, sirf apni listing delete hoti hai:
```sql
create table books(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null check(length(title) between 2 and 80), kind text not null check(kind in('Rent','Sale')), price int not null check(price between 0 and 100000),
 seller text not null check(length(seller)<=40), phone text not null check(phone ~ '^[6-9][0-9]{9}$'), area text not null check(length(area)<=60),
 lat float8 not null check(lat between -90 and 90), lng float8 not null check(lng between -180 and 180), created_at timestamptz default now());
alter table books enable row level security;
revoke all on books from anon, authenticated;
grant select(id,user_id,title,kind,price,seller,area,lat,lng,created_at) on books to anon;
grant select, delete on books to authenticated;
grant insert(title,kind,price,seller,phone,area,lat,lng) on books to authenticated;
create policy read_all on books for select to anon, authenticated using(true);
create policy own_ins on books for insert to authenticated with check(user_id=auth.uid());
create policy own_del on books for delete to authenticated using(user_id=auth.uid());
create function limit_books() returns trigger language plpgsql as $$ begin if (select count(*) from books where user_id=auth.uid())>=5 then raise exception 'max 5 listings'; end if; return new; end $$;
create trigger lim before insert on books for each row execute function limit_books();
create table ai_usage(user_id uuid references auth.users on delete cascade, day date, n int default 0, primary key(user_id,day));
alter table ai_usage enable row level security;
```
Purani `books` table ho to pehle `drop table books;`. Abhi bhi koi user jhoothi listing daal sakta hai, isliye gadbad dikhe to Supabase dashboard se hata do.

## Login aur cloud sync
Supabase SQL Editor me chalao, phir Authentication me Email login on rakho (confirm email on ho to signup ke baad mail se confirm karna padega):
```sql
create table user_data(user_id uuid primary key references auth.users on delete cascade, data jsonb not null, updated_at timestamptz default now());
alter table user_data enable row level security;
create policy own on user_data for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
```
Do device par alag data ho to dono merge hote hain (neeche "Sync kaise kaam karta hai").

## Naye features (v11)
Habits (streak + calendar heatmap), Syllabus tracker (subject → unit → topic + exam countdown), Money (kharcha/kamai/bachat, food budget, savings goals, graphs), Monthly Report (month-on-month, best day, weakest area, goal completion) aur AI Weekly Coach. Naya dashboard layout (sidebar, stats, My Focus, Schedule, profile + statistics).

## Sync kaise kaam karta hai
- Sync ka akela owner `v10.js` hai (`syncNow()`): ek waqt me ek hi cycle (pull → merge → zaroorat ho to push). Startup, login, online, tab wapas dikhna aur 3 min ka timer, sab isi se guzarte hain.
- Har record (meal, study, gym, label, kharcha, habit, topic...) ki apni `id` hai. Same din par do device alag records jodein to dono bachte hain; same record dono badlein to naya (`_u`) jeetta hai; delete tombstone se sync hota hai. Sleep/water jaise single fields last-writer-wins hain. Code: `merge.js`, tests: `node tests/merge.test.js`.
- Backup restore ke baad cloud ke naye records bhi merge ho jaate hain (restore "replace" nahi, "merge" hai).

## AI Coach (Claude API): chat + weekly plan
API key kabhi website ke code me mat daalo. Supabase CLI se:
```
supabase functions deploy ai-coach
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
```
`ai-coach` ab do mode me chalta hai: `chat` (chhota jawab) aur `weekly` (AI Weekly Coach). Weekly page par AI ko jo data jaata hai wo bhejne se pehle dikhta hai; kharche ka summary sirf tick karne par jaata hai. Anthropic console me monthly spend limit zaroor lagao.

## AI limit (atomic) aur account delete
Pehle SQL ek baar chalao (Supabase SQL Editor): `supabase/migrations/20261212_ai_limit.sql`. Phir:
```
supabase functions deploy ai-coach
supabase functions deploy delete-account
```
- Limit 20/din/user. `ai_reserve()` ek SQL statement me "limit se kam ho to +1" karta hai, isliye parallel requests limit paar nahi kar sakti (60 parallel call par exactly 20 paas, Postgres par test kiya). Provider fail/timeout/empty jawab par `ai_release()` slot wapas kar deta hai, yaani quota sirf successful jawab par kharch hota hai.
- Profile me do alag actions hain: "Is device ka data hatao" (sirf local; login ho to optional logout) aur "Cloud account delete" (sirf login hone par dikhta hai; server success par hi session hatata hai, local data nahi chhoota).

## PWA
`sw.js` me `icon-512-maskable.png` aur saari nayi files cache list me hain. Cache naam `growth-v11`.
