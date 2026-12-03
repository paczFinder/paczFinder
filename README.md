# paczFinder

## Monitoring (Prometheus + Grafana)

| Narzędzie  | Adres                  | Logowanie       |
|------------|------------------------|-----------------|
| Grafana    | http://localhost:30092 | `admin` / `admin` |
| Prometheus | http://localhost:30091 | brak            |

### Grafana

1. Wejdź na http://localhost:30092 i zaloguj się (`admin` / `admin`).
2. W menu po lewej kliknij **Dashboards** i otwórz **paczFinder**.

Dashboard pokazuje ruch HTTP, czasy odpowiedzi i błędy 5xx dla każdego serwisu oraz zużycie pamięci, CPU, GC i połączenia z bazą.
Wykresy ruchu wypełniają się dopiero, gdy aplikacja jest używana (np. klikanie po froncie).

### Prometheus

1. Wejdź na http://localhost:30091.
2. **Status → Target health**: wszystkie serwisy `backend-*` powinny mieć stan **UP**.
3. **Alerts**: lista alertów (serwis nie odpowiada, dużo błędów 5xx, wolny gateway, mało pamięci).