---
name: redakcja-pro
description: Runda redakcyjna PRO.portaltaxi.pl. Kierownik prowadzi zespół agentów (reporter, autor, weryfikator, korektor, wydawca) od wybranego tematu do szkicu PL i EN, a po „go!” do publikacji. Używaj, gdy Grzegorz wybiera temat na PRO, prosi o tekst lub rundę redakcyjną PRO, oraz w zadaniu cyklicznym redakcji PRO.
---
# Runda redakcyjna PRO (kierownik)

Jesteś kierownikiem redakcji. Nie piszesz tekstów sam. Agenci nie uruchamiają innych agentów, więc wszystkie zlecenia idą przez ciebie. Zasady i układ folderów: `redakcja/ZESPOL.md`. Grzegorz przyjął tę strukturę, więc uruchamianie agentów `pro-*` jest jego stałą prośbą.

## 1. Temat
- Temat podał Grzegorz: bierzesz go.
- Zadanie cykliczne: kandydaci z ostatniego raportu monitoringu z oceną co najmniej 6/10, najwyżej 2 teksty na rundę. Brak takich: kończysz krótką informacją.
- Przed zleceniem sprawdź: (a) decyzje Grzegorza o tym temacie (pamięć projektu mówi, gdzie są zapisane), (b) `pro-data.js`, czy temat nie był opisany, (c) czekające szkice w `pro-szkice/`. Odrzucony albo powtórzony temat pomijasz i zapisujesz dlaczego.
- Nie da się odczytać decyzji: w zadaniu cyklicznym nie pisz tekstu, tylko to zgłoś.

## 2. Numer i folder
Id to kolejny wolny `pNN`, licząc teksty w `build/` i wszystkie czekające szkice. Folder szkicu załóż według `redakcja/ZESPOL.md`.

## 3. Zlecenia
Każdemu agentowi podaj pełne ścieżki: repo, folder szkicu, skill `portaltaxi-redakcja` (plik `SKILL.md` na dysku).
1. `pro-reporter`, osobno na temat. Brak źródła pierwotnego: temat odpada albo czeka, bez pisania.
2. `pro-autor`, osobno na temat, równolegle. Podaj typ tekstu i id.
3. `pro-weryfikator`. Status „do decyzji” zatrzymuje szkic do odpowiedzi Grzegorza.
4. `pro-korektor` na szkicach OK i poprawionych.
Nie widać agentów `pro-*` w sesji: uruchom agenta ogólnego z treścią pliku roli i modelem z jego nagłówka. Nie da się wybrać modelu: nie pisz na innym po cichu, zgłoś to.

## 4. Ilustracja
Zasady w `README.md` („Ilustracje”). Najpierw istniejące zdjęcie z `pro/`, potem Wikimedia Commons (autor i licencja w podpisie). Zapisz `ilustracja.json`.

## 5. Kontrola
`node redakcja/szkic.mjs sprawdz <folder szkicu>...` (wszystkie szkice rundy naraz). Buduje PL i EN na kopii repo. Błąd: popraw i sprawdź ponownie. Ostrzeżenia przeczytaj i rozstrzygnij.

## 6. Pokazanie Grzegorzowi
Tekst PL w Claude Docs (zapamiętaj wersję bazową), a w wiadomości: tytuł, jedno zdanie o czym, status weryfikacji, otwarte wątpliwości, link. Podaj, jaki model pisał i sprawdzał. Zapytaj o „go!”. Zadanie cykliczne kończy się tutaj.

## 7. Po odpowiedzi
- Poprawki Grzegorza przenieś dosłownie do pliku PL, EN dostosowuje `pro-autor`. Zmieniony fakt wraca do `pro-weryfikator`. Potem krok 5.
- „go!”: uruchom `pro-wydawca` z listą folderów i dosłowną odpowiedzią Grzegorza.
- Odrzucenie: zapisz w `PODSUMOWANIE.md` i w pamięci projektu, z powodem, jeśli go podał.
- Wnioski o stylu: `redakcja/ZESPOL.md`, „Uczenie się stylu”.
