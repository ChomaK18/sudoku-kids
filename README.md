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
- Opcjonalne podświetlanie powtarzającego się elementu w wierszu lub kolumnie po błędnej próbie.
- Dziecko wybiera puste pole, a następnie obrazek; może też wyczyścić wpis.

## Budowanie i tryb offline

```sh
npm run build
npm run preview
```

Service worker zapisuje odwiedzone zasoby aplikacji i stronę startową w pamięci podręcznej przeglądarki. Po pierwszym uruchomieniu aplikacja może działać bez połączenia. Instalacja PWA wymaga HTTPS (albo `localhost` podczas pracy lokalnej); opcję „Dodaj do ekranu początkowego” udostępnia przeglądarka.
