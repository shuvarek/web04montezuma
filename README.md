# Chłopek — długi korytarz

Nowy prototyp przeglądarkowej gry w HTML, CSS, JavaScript i SVG. Chłopek jest dwa razy większy niż w poprzedniej wersji, a długi korytarz piramidy przesuwa się wraz z jego ruchem. Na razie nie ma przeciwników. Cień pozostaje na podłodze, ma czarną stałą przezroczystość i zmniejsza się podczas skoku bez rozjaśniania.

## Sterowanie

- `A`/`D` lub strzałki w lewo i w prawo — chodzenie.
- `Spacja`, `W` lub strzałka w górę — skok.
- Na urządzeniach dotykowych dostępne są przyciski kierunku i skoku.
- Kamera przesuwa tło, dzięki czemu Chłopek może przejść przez długi korytarz.

## Uruchomienie lokalne

Otwórz `index.html` w przeglądarce albo uruchom statyczny serwer HTTP w katalogu projektu.

## Sprawdzenia

Wymagany jest Node.js 18 lub nowszy.

```sh
npm run check
npm test
```

## Wydajność

Świat jest podzielony na chunk'i szerokości ekranu. Wyświetlane są tylko chunki przecinające widok kamery.

## GitHub Pages

W ustawieniach repozytorium otwórz **Settings → Pages**, wybierz **Deploy from a branch**, branch `main` i folder `/ (root)`, a następnie zapisz. Strona będzie dostępna pod adresem `https://shuvarek.github.io/web04montezuma/`.
