# Zespół redakcji PRO

Wzór: redakcja ClaudeBloga. PRO ma osobny zespół, bo inne są źródła, styl i rytm. Agenci: `.claude/agents/pro-*.md`. Kierownik: `.claude/skills/redakcja-pro/SKILL.md`. Agenci wczytują się na starcie sesji.

| Rola | Co robi | Gdzie pisze | Model |
|---|---|---|---|
| **Monitoring** (istniejące zadanie cykliczne) | Znajduje tematy, podaje kandydatów na teksty | mail | jak w zadaniu |
| **Kierownik** (główna sesja) | Sprawdza decyzje Grzegorza, zleca, dobiera ilustrację, pokazuje wynik | folder rundy | ten sam co sesja |
| **pro-reporter** | Zbiera do wybranego tematu źródła pierwotne i fakty | folder rundy | Sonnet |
| **pro-autor** (jeden na temat) | Pisze tekst PL i EN | folder szkicu | Opus 5.5, medium |
| **pro-weryfikator** | Sprawdza każde zdanie w źródle, przepisy, oryginalność | folder szkicu | Opus 5.5, medium |
| **pro-korektor** | Język i styl, bez zmiany faktów | folder szkicu | Opus 5.5, medium |
| **pro-wydawca** | Po „go!” wgrywa, buduje, publikuje i sprawdza na żywo | repo | Opus 5.5, medium |

Model piszących i sprawdzających to decyzja Grzegorza z 10.12.2026.

```
temat → reporter → autorzy (równolegle) → weryfikator → korektor
      → kontrola skryptem → Grzegorz: „go!” → wydawca → pro.portaltaxi.pl
```

## Różnice wobec ClaudeBloga
- Zwiad robi istniejący monitoring rynku, więc zespół nie szuka tematów od nowa. Reporter pogłębia temat już wybrany.
- Weryfikator sprawdza dodatkowo przepisy (artykuł, etap prac, data stanu) i oryginalność tekstu.
- Bez ramki „Pojęcia” i objaśniania branży.
- Szkice leżą poza repo, bo repo PRO jest publiczne, a repo ClaudeBloga prywatne.

## Bezpieczniki
1. Publikacja tylko po „go!” Grzegorza dla wymienionych szkiców. Zadanie cykliczne nigdy nie publikuje.
2. Reporter, autor, weryfikator i korektor nie zmieniają plików w repo.
3. Szkice tylko w folderze projektu, nigdy na gałęzi tego repo (także podglądy Cloudflare są publiczne).
4. Dane firm z bazy branży nie trafiają do tekstów ani do zewnętrznych narzędzi.
5. Temat odrzucony przez Grzegorza nie wraca, chyba że pojawił się nowy fakt (nowa decyzja, etap, liczby).
6. Poprawka faktu w opublikowanym tekście dostaje w treści notę z datą.

## Folder szkicu
`<folder projektu>/pro-szkice/RRRR-MM-DD/<id>/`
- `new_<id>.js`: tekst PL w formacie `build/new_pNN.js`, bez pól `img` i `imgCaption`
- `<id>.md`: wersja EN w formacie `build/en/<id>.md`, z polem `translated` w nagłówku
- `ilustracja.json`: `{"img": "pro/plik.jpg", "pl": "podpis", "en": "caption"}`
- nowe zdjęcie: `pro/plik.jpg` (ok. 1100 px) i `thumbs/pro/plik.jpg` (540 px)
- `fakty.md` (reporter) i `weryfikacja.md` (weryfikator)

W folderze rundy leży `PODSUMOWANIE.md`.

## Uczenie się stylu
1. Kierownik zachowuje wersję szkicu sprzed redakcji Grzegorza i porównuje ją z jego wersją.
2. Powtarzalna zmiana (co najmniej 2 przypadki) albo jego uwaga „zawsze/nigdy” staje się propozycją reguły z dowodem „było → jest”. Poprawka faktu nie jest regułą stylu.
3. Po jego zgodzie reguła trafia do sekcji 13 skilla `portaltaxi-redakcja`. Jego poprawka zawsze wygrywa z regułą.
