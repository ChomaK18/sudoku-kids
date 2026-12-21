# Sudoku razem

Obrazkowe sudoku dla małych dzieci. Gra działa bez zewnętrznych usług i może zostać zainstalowana jako aplikacja PWA.

## Uruchomienie lokalne

```sh
npm install
npm run dev
```

## Gra

- Plansze 4 × 4 (regiony 2 × 2), 6 × 6 (regiony 2 × 3) i 9 × 9 (regiony 3 × 3).
- Proste, losowo generowane układy z poprawnym rozwiązaniem.
- Możliwość uzupełniania planszy obrazkami albo cyframi.
- Cztery wbudowane kolekcje obrazków: zwierzątka, owoce, kosmos i kształty.
- Wybór rozmiaru planszy, trybu i kolekcji w ustawieniach dla rodzica.
- Opcjonalne podświetlanie powtarzającego się elementu w wierszu, kolumnie i regionie po błędnej próbie.
- Dziecko wybiera puste pole, a następnie obrazek; może też wyczyścić wpis.

## Budowanie i tryb offline

```sh
npm run build
npm run preview
```

Service worker zapisuje odwiedzone zasoby aplikacji i stronę startową w pamięci podręcznej przeglądarki. Po pierwszym uruchomieniu aplikacja może działać bez połączenia. Instalacja PWA wymaga HTTPS (albo `localhost` podczas pracy lokalnej). Na Androidzie Chrome może pokazać przycisk „Zainstaluj”, gdy spełnione są warunki instalacji; zależy to m.in. od wersji przeglądarki i wcześniejszej aktywności na stronie. Jeśli przycisk się nie pojawia, użyj menu Chrome → „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”. Na iPhonie/iPadzie użyj Udostępnij → „Dodaj do ekranu początkowego”.

## Publikacja na GitHub Pages

Repozytorium zawiera workflow GitHub Actions, który po każdym pushu do `main` buduje aplikację i publikuje katalog `dist`. Dla repozytorium `ChomaK18/sudoku-kids` aplikacja jest budowana ze ścieżką `/sudoku-kids/`.

W ustawieniach repozytorium wybierz **Settings → Pages → Build and deployment → Source: GitHub Actions**. Następnie sprawdź zakładkę **Actions**: po zakończonym workflow link do opublikowanej strony pojawi się w szczegółach wdrożenia. Zwykle będzie to `https://chomak18.github.io/sudoku-kids/`.
