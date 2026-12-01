# F-W23 — plan wykonania

Baza kodu: 97e2888 (brief); brief SHA256: 96bdf358e4af5c3857bb2e7cba54f6cc90d39bc5e7cda01e45fb8ad1fd69b66e.
Autoryzacja: [decyzja 01](decisions/01.md). F-W22 odłożony; nie jest zależnością.
Plan wymaga niezależnego review przed zmianą kodu.

## Zweryfikowany punkt wyjścia

hcom_state.py przechowuje kontrakt i sesję, sprawdza względne scope i local-v1;
nie bada Git. multi_repo.py już dostarcza mapę multi-repo-contract-v1, preflight,
receipt i integration; jego aliasy to ścieżki względem parent, także do zewnętrznych
checkoutów po wykazaniu dostępu. Przyjęcie samego tekstu COMPLETE nie jest odbiorem.
Feature-execute/flow wybierają hcom tylko jawnie; generator pakuje wspólne źródła
obu ról. Brak potrzeby zmiany silnika MCP ani schematu jego bazy.

## Minimalne rozwiązanie i wspólny kontrakt

1. Jeden punkt zasad routingu w feature-execute, wskazywany przez flow i guide:
   zapisany transport/historyczne wykonanie wyprzedzają domyślność; jawne zlecenie
   i konfiguracja projektu wybierają nowy transport tylko bez nierozliczonej pracy.
   Brak danych historycznego transportu wymaga odczytu dowodów, nigdy nowego startu.
   Brak autoryzacji delegacji lub jawne wykonanie lokalne nie uruchamia hcom.
   Obecny resolver workflow/pina pozostaje; nie naprawiamy brakującego pina fallbackiem.
2. Opcjonalne repo_map w kontrakcie hcom: {path, sha256}, wskazujące mapę F-W20.
   Mapa wiąże feature, task, parent workspace/base/ledger oraz scope rundy.
   Kontrakt pozostaje w parent .hcom-work; report/ledger również należą do parenta.
   Globy child są logicznymi aliasami mapy, a nie pozwoleniem na dowolny escape.
   Dopasowania i preflight używają multi_repo.py, bez kopiowania reguł do nowego silnika.
3. Prepare i executor przed zapisem sprawdzają zamrożony hash i realny preflight.
   Report dodaje istniejącą linię REPOS i committed sidecar F-W20. COMPLETE wymaga
   pozytywnego per-repo receipt z Git; PARTIAL pozostaje raportowalny także gdy
   nie powstała jeszcze pełna dostawa. Koordynator nadal robi review kodu i testów.
   Powtórne odczyty/finish kontrolują spójność dowodów; nie przyznają dispatch.
4. Recovery zachowuje frozen map i sesję. Następna runda używa nowej mapy/baz,
   ale tych samych zweryfikowanych checkoutów; uncertain send nie staje się retry.
   Partial commit w jednym repo zachowujemy, nie cofamy całego zestawu.
5. Instrukcje obu ról odsyłają do F-W20 przygotowania i integracji zależność-first.
   Przyszły F-W22 wykorzystuje routing F-W23, a sam dostarcza osobny lifecycle.
   Nowe lokalne kandydackie wydanie workflow 1.2.0; Bridge pozostaje 0.8.4.
   Nie przepisujemy registry ani istniejących wydań, nie aktualizujemy projektów.

## Kolejność i własność

Zadania są sekwencyjne: W23-01 (routing/kontrakt), W23-02 (helpery/testy),
W23-03 (instrukcje/pakiety/integracja/pilot). Jeden wykonawca źródeł i generatora;
koordynator posiada brief/index/decyzje/reviews/statusy. Brak równoległych edycji.
Repo produktu jest jedno; dodatkowe repo są wyłącznie izolowanymi fixture'ami.

## Walidacja

Testy CLI z rzeczywistymi jednorazowymi Git repo obejmą: hash/podmienioną mapę,
niezgodność task/base/scope/checkout, clean parent + brak/brudny child,
per-commit scope, submodule/read-only drift, partial i kolejną rundę tej samej sesji,
legacy bez repo_map. Używać istniejących fixture'ów F-W20, nie odtwarzać całego systemu.
Scenariusze routingu obejmują nowy feature, jawny bridge/local, zakaz delegacji,
stary bridge bez transportu, resume hcom, brak hcom i planning-only.
Pełne wymagane testy AGENTS, packages:check i dokumentacja. Weryfikacja pakietu obu
klientów i niezmienności zarejestrowanych historycznych wydań.

Pilot: disposable parent + child, rzeczywiste hcom i Claude. Pierwsza dostawa
zmienia obie biblioteki i przechodzi receipt. Kolejne autoryzowane korekta/rozszerzenie
sprawdzają tę samą sesję oraz nowe bazy bez odtwarzania checkoutów. Instrukcje
koordynatora nie podpowiadają hcom w promptcie featura, aby zbadać routing.
Budget i granice: decyzja01. Dowody lokalne poza Git, raport anonimizowany.
Bez modeli test helperów nie dowodzi zachowania agentów. Brak możliwości pilota
pozostawia odpowiednie AC unverified, nie PASS; reszta pracy trwa.

## Ryzyka i ograniczenia

Nowy brief nie usuwa starych zasad doboru instrukcji. Piny i locki wymagają jawnego
wyboru nowego wydania; nie modyfikujemy bundla prowadzącego bieżącą pracę.
Uprawnienia do zewnętrznego checkoutu i wspólnego gitdir są cechą klienta, nie mapy;
fixture Linux nie dowodzi uprawnień macOS. Domyślne child worktree/clone umieszczamy
wewnątrz parent; istniejące zewnętrzne aliasy wymagają procedury F-W20.
