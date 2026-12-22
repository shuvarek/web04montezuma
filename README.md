# Skarb Świątyni

Oryginalna przeglądarkowa gra przygodowa w HTML, CSS, JavaScript i SVG, inspirowana przygodowymi grami z dawnych komputerów. Gra nie używa zewnętrznych zależności ani plików graficznych.

## Rozgrywka

Eksploruj sześć połączonych komnat piramidy. Przejścia prowadzą w różne strony; część wymaga skarbów lub odkrycia sekretu. Wykonuj zadania: znajdź trzy skarby, odkryj sekretną komnatę i odzyskaj serce piramidy. Mapa pokazuje odwiedzone komnaty, a `E` służy do odkrywania sekretów. Kontakt z przeciwnikiem lub upadek kosztuje życie.

## Postać

Chłopek jest zaadaptowany z [repozytorium web03animacja](https://github.com/shuvarek/web03animacja) i renderowany jako SVG w `chlopek.js`, z animacją chodzenia, skoku i wspinaczki. Przeciwnicy są animowanymi strażnikami renderowanymi w `enemy.js`. Akcja toczy się w zamkniętych komnatach piramidy.

## Sterowanie

- `A`/`D` lub strzałki w lewo i w prawo — ruch.
- `W`, strzałka w górę lub `Spacja` — skok; na drabinie także wejście w górę.
- `S` lub strzałka w dół — zejście z drabiny.
- `E` lub `Enter` — interakcja i odkrywanie sekretów. Drzwi otwierają się automatycznie po podejściu z kluczem.
- Na urządzeniach dotykowych dostępne są przyciski sterowania.

## Uruchomienie lokalne

Otwórz `index.html` w przeglądarce albo uruchom statyczny serwer HTTP w katalogu projektu.

## Sprawdzenia

Wymagany jest Node.js 18 lub nowszy.

```sh
npm run check
npm test
```

## GitHub Pages

W ustawieniach repozytorium otwórz **Settings → Pages**, wybierz **Deploy from a branch**, branch `main` i folder `/ (root)`, a następnie zapisz. Strona będzie dostępna pod adresem `https://shuvarek.github.io/web04montezuma/`.
