# Raspberry Pi élesítés (Debian/Raspberry Pi OS)

Ez a leírás a projektet helyi hálón vagy publikus címen futtatja `nginx` + `systemd` mögött.

## 1) Csomagok telepítése

```bash
sudo apt update
sudo apt install -y git curl nginx postgresql postgresql-contrib
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Ellenőrzés:

```bash
node -v
npm -v
```

## 2) PostgreSQL adatbázis

```bash
sudo -u postgres psql
```

`psql`-ben:

```sql
CREATE ROLE gamma_user WITH LOGIN PASSWORD 'eros_jelszo';
CREATE DATABASE gamma OWNER gamma_user;
\q
```

## 3) Projekt kihelyezése

```bash
sudo mkdir -p /var/www
cd /var/www
sudo git clone <A_TE_REPO_URL> gamma
sudo chown -R $USER:$USER /var/www/gamma
cd /var/www/gamma
```

## 4) Környezeti változók

```bash
cp deploy/raspberry-pi/.env.production.example .env
nano .env
```

Kötelezően töltsd ki:

- `DATABASE_URL`
- `TWITCH_CLIENT_ID`
- `TWITCH_CLIENT_SECRET`
- opcionálisan `RAWG_API_KEY`

## 5) Build + Prisma

```bash
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run build
```

## 6) systemd szolgáltatás

```bash
sudo cp deploy/raspberry-pi/gamma-playable-now.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable gamma-playable-now
sudo systemctl start gamma-playable-now
sudo systemctl status gamma-playable-now --no-pager
```

## 7) Nginx reverse proxy

```bash
sudo cp deploy/raspberry-pi/nginx-gamma.conf /etc/nginx/sites-available/gamma
sudo ln -sf /etc/nginx/sites-available/gamma /etc/nginx/sites-enabled/gamma
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

Most a Pi IP-jén elérhető lesz (`http://<pi-ip>`).

## 8) HTTPS (opcionális, domainnel)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d <domained.hu>
```

## Frissítés később

```bash
cd /var/www/gamma
git pull
npm install
npm run prisma:generate
npm run build
sudo systemctl restart gamma-playable-now
```

Ha a séma változott:

```bash
npm run prisma:migrate -- --name update
```
