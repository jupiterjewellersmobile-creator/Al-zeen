# AL ZEEN GOLD STUDIO

## Put it online (GitHub Pages)
1. Unzip. Create a new GitHub repository.
2. Add file > Upload files > select ALL files > Commit.
3. Settings > Pages > Deploy from a branch > main / root > Save.
4. Open the link. iPhone: Safari > Share > Add to Home Screen. Android: Chrome > menu > Install app.

## Cloud sync and owner sign-in (Supabase)
1. Create a project at supabase.com. SQL Editor > paste schema.sql > Run.
2. Authentication > Users > Add user (your email and password, auto confirm).
3. Authentication > Sign In / Providers > turn OFF "Allow new users to sign up".
4. Put the Project URL and anon public key in config.js, upload again.
The anon key is meant to be public; row level security protects the data. Never use service_role here.

## Prices
Live spot gold comes from api.gold-api.com (no key needed). Per gram = USD/oz x 13.7628 / 116.64 x purity (24K 1, 22K .920, 21K .875, 18K .750) + your adjustment.
This is the international rate, not the UAE retail board rate: set adjustments in Settings to match your market.
History keeps one rate per day (Dubai date), on days the app is opened or a rate is entered.

## After changing any file
Change 'alzeen-v1' to 'alzeen-v2' in sw.js.
