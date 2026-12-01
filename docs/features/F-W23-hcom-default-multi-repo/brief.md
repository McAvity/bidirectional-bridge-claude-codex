# F-W23-hcom-default-multi-repo — domyślny hcom i praca nad wieloma repozytoriami

Status: brief do planowania, 2026-12-01. Użytkownik zlecił połączenie obu tematów
w jeden nowy feature. Zlecenie obejmuje opis; nie jest zgodą na implementację,
uruchomienie modeli, migrację istniejących projektów ani wydanie.

Aktualizacja 2026-12-01: użytkownik zlecił implementację F-W23 teraz;
[decyzja 01](decisions/01.md) zastępuje powyższy historyczny zakres design-only.
F-W22 wykonamy później: F-W23 dostarcza routing, F-W22 wykorzysta go w instalacji/migracji.

## Cel i przebieg użytkownika

Użytkownik definiuje i planuje feature w dowolnym checkoutcie parenta, integruje
jego dokumentację, tworzy parent worktree i zleca `feature-execute F-X` lub cały
`feature-flow`. Gdy uzgodniony zakres obejmuje delegowanie implementacji Claude’owi,
koordynator domyślnie używa hcom. Nie trzeba dopisywać „przez hcom”, zakładać ręcznie
checkoutów zależności ani dzielić jednego featura wyłącznie dlatego, że zmiany
obejmują kilka repozytoriów Git.

Jeden feature, jeden główny workspace, jeden stan koordynacji i jedna sesja Claude’a
mogą obejmować dostawę kilku repozytoriów. Wynik musi identyfikować i weryfikować
zmiany każdego z nich oraz ich wspólne działanie.

## Punkt wyjścia i powiązania

- Workflow 1.1.6 wybiera hcom tylko na jawne zlecenie lub według zapisanego
  `execution.transport`. Brak wyboru zachowuje wcześniejszy routing local/Bridge.
- [F-W21](../F-W21-hcom-mvp/brief.md) świadomie ograniczył MVP do jednego repo/worktree.
  `hcom-loop.md` nadal wyklucza multi-repo, a kontrakt/raport opisuje jedną bazę
  commitów i zakres ścieżek względem workspace. Samo usunięcie zakazu nie zapewnia
  odbioru zmian w repozytorium zagnieżdżonym lub ignorowanym przez parenta.
- [F-W20](../F-W20-multi-repo-execution/brief.md) dostarczył zasady izolacji, mapę
  repozytoriów, odbiór i integrację per repo oraz helper `multi_repo.py`. To punkt
  ponownego użycia, nie powód budowania drugiego systemu kontroli repozytoriów.
- [F-W22](../F-W22-hcom-native/brief.md) już planuje domyślny hcom w ścieżce bez
  własnego MCP, instalację i migrację; multi-repo pozostawił poza zakresem.
  F-W23 obejmuje wspólny rezultat wyboru transportu i wielorepozytoryjnego wykonania.
  Planner ma rozliczyć wspólny zakres z aktualnym planem F-W22 i wykorzystać jego
  dostawę lub wskazać jedno współdzielone zadanie/zależność. Nie tworzyć dwóch
  implementacji routingu. F-W23 nie anuluje ani nie uznaje F-W22 za dostarczony.

## Wymagane zachowanie

### 1. Domyślny wybór przy nowym wykonaniu

Dla nowego wykonania bez zapisanego transportu i bez wcześniejszego wykonania,
z uprawnieniem do delegacji, domyślną ścieżką koordynator → Claude jest hcom.
Sam fakt dostępności narzędzi MCP lub zainstalowania Bridge’a nie wybiera starej
ścieżki. Jawny wybór użytkownika, obowiązująca konfiguracja projektu wybierająca
transport oraz zapisany transport mają pierwszeństwo przed domyślnym.
Polecenie „zrób sam”, brak uprawnienia do delegacji i zlecenie wyłącznie planowania
nie uruchamiają wykonawcy. Domyślna technologia nie rozszerza autoryzacji.

Wybór jest zapisany przed pierwszym dispatch i zachowany podczas kontynuacji,
kompakcji, wznowienia oraz upgrade’u workflow. Istniejące wykonanie bez pola
transportu musi zostać rozpoznane po jego stanie i historii; brak pola nie oznacza
nowego featura. Nie przełączamy automatycznie aktywnej ani nierozliczonej pracy
Bridge na hcom i nie tworzymy zastępczej sesji po błędzie.

Brak hcom, niezgodny klient lub brak wymaganej konfiguracji daje konkretną diagnozę
przygotowania środowiska. Nie następuje cichy powrót do Bridge’a ani implementacja
lokalna wbrew wybranemu sposobowi pracy. Stan innego, nierozliczonego wykonania
w tym workspace rozlicza się przed uruchomieniem konkurencyjnej pracy.

### 2. Jeden koordynator, wiele repozytoriów

Parent workspace pozostaje kotwicą featura i namespace stanu hcom. Nie tworzymy
osobnej bazy, managera, featura ani sesji Claude’a dla każdego repo. Lokalizacja
stanu koordynacji nie jest sandboxem, granicą uprawnień ani dowodem odbioru kodu.

Przed pierwszym zależnym zapisem koordynator rozpoznaje repozytoria faktycznie
edytowane lub zapisywane przez build, testy, instalację, hooki i codegen. Stosuje
reguły F-W20: izolowane checkouty dla zapisu, ponowne użycie właściwego środowiska
po weryfikacji, kontrola rzeczywistych ścieżek i zależności, brak ingerencji
w współdzielone checkouty lub pracę innego featura. Zwykłe katalogi monorepo nie
stają się osobnymi repozytoriami. Zależność faktycznie tylko do odczytu może być wspólna.

Brak child checkoutu jest rutynowym przygotowaniem execute w uzgodnionym zakresie,
a nie wymaganiem nowego planu lub ręcznej pracy użytkownika. Planowanie nie tworzy
przyszłych worktree. Dotyczy to także submodule oraz poprawnie przygotowanych
lokalnych zależności; zewnętrzne ścieżki wymagają wykazanego dostępu wykonawcy,
bez obchodzenia uprawnień klienta. Nie obiecujemy wspierania niezweryfikowanego
układu ścieżek na podstawie samego symlinka.

### 3. Kontrakt, dostawa i wznowienie

Kontrakt hcom jednoznacznie wiąże rundę i sesję wykonawcy z niezmiennym mapowaniem
repo → checkout → branch → baza → zakres zapisu → cel integracji oraz zależnościami.
Używamy istniejącego formatu F-W20 tam, gdzie jest zgodny; planner ma sprawdzić
konkretne granice obecnych helperów. Nie wpisujemy prywatnych ścieżek hosta do
przenośnej dokumentacji featura.

Raport i odbiór obejmują dostarczone rewizje, zmiany, stan drzewa oraz wyniki kontroli
każdego repo. Parent `git status` lub pojedyncze `BASE..HEAD` nie wystarczają jako
odbiór całości. Brak lub niespójność dostawy jednego wymaganego repo pozostaje
jawnym brakiem; nie może dać COMPLETE całej rundy. Testy integracyjne identyfikują
rzeczywiście sprawdzony zestaw rewizji, a review obejmuje ten zestaw.

Wznowienie wykorzystuje dotychczasowe powiązania i sesję. Wykrywa zmianę checkoutu,
bazy lub zależności; nie resetuje stanu, nie dubluje wykonanej rundy i nie zakłada
nowych child worktree tylko dlatego, że rozmowa została wznowiona. Częściowa dostawa
lub awaria po commicie w jednym repo zachowuje commity i historię wszystkich repo;
nie jest automatycznie wycofywana ani przedstawiana jako pełny wynik.

Integracja obejmuje wszystkie zmienione repo w kolejności zależności, z aktualizacją
pinów i testem połączonego wyniku. Merge parenta nie zamyka sam integracji. Nadal
obowiązują odrębne granice zgody na merge, push, publikację i wdrożenie.

### 4. Dystrybucja i zgodność

Obie role otrzymują zgodne instrukcje wyboru transportu, przygotowania i odbioru.
Celem jest dostawa w nowym wydaniu feature-workflow, wykorzystująca F-W19; samo
rozszerzenie hcom nie powinno wymagać upgrade’u silnika MCP Bridge. Planner ma
zweryfikować to założenie i nazwać ewentualną rzeczywistą zależność.

Rozpoczęte feature’y zachowują przypięte instrukcje, transport i istniejące dowody.
Nowa funkcja trafia do nich wyłącznie przez wspieraną jawną zmianę workflow w punkcie
bez aktywnej rundy, bez podmiany plików przypiętej paczki. Ta zmiana nie jest sama
w sobie zgodą na migrację projektu z aktywnego Bridge’a. Regresja single-repo
oraz jawnego legacy Bridge jest częścią walidacji.

## Kryteria odbioru

| ID | Obserwowalny rezultat |
| --- | --- |
| AC-01 | Nowe autoryzowane wykonanie bez wyboru transportu używa hcom po zwykłym zleceniu `feature-execute` lub `feature-flow`; nie wymaga specjalnego promptu ani dodatkowego AGENTS.md. |
| AC-02 | Jawny wybór innego wspieranego transportu, wykonanie lokalne i ograniczenie delegacji są respektowane; brak hcom nie uruchamia cichego fallbacku. |
| AC-03 | Kontynuacja zachowuje transport i sesję; historyczne wykonanie bez pola transportu lub nierozliczony Bridge nie zostają potraktowane jako nowy start hcom. |
| AC-04 | Z parent worktree zawierającego przygotowany plan agent przygotowuje izolowane repozytoria zapisu według F-W20, w tym brakujące checkouty; wspólne/obce checkouty pozostają nietknięte. |
| AC-05 | Jeden feature i jedna sesja Claude’a przez hcom dostarczają spójną zmianę w parent i co najmniej jednym osobnym repo; w kontrakcie i odbiorze można ustalić bazę, zakres i wynik każdego repo. |
| AC-06 | Czysty parent z brakującą, brudną lub niezgodną dostawą ignorowanego child repo nie daje pełnego odbioru. Osobno wykrywane są niezgodne ścieżki, bazy i zależności użyte w testach. |
| AC-07 | Korekta i wznowienie po częściowej dostawie zachowują właściwe checkouty, commity, poprzednie dowody i tę samą sesję; nie dublują wykonanej lub niepewnie wysłanej pracy. |
| AC-08 | Weryfikacja integracji obejmuje właściwy zestaw repozytoriów. Autoryzowana integracja zapisuje wyniki per repo; sam merge parenta nie oznacza ukończenia całości. |
| AC-09 | Istniejące przypadki single-repo i jawny legacy Bridge nadal działają; stare locki i paczki nie są zmieniane przez instalację nowego wydania workflow. |
| AC-10 | Instrukcje koordynatora i wykonawcy, helpery oraz dokumentacja są zgodne; planner rozliczył wspólny zakres z F-W22 bez dublowania implementacji. |

Testy bez modeli mają pokryć wybór transportu, izolację, odbiór negatywny, wznowienie
oraz zgodność wcześniejszego trybu. Plan powinien także przewidzieć ograniczoną próbę
Codex → Claude przez hcom z dwoma repo, jedną korektą i kontynuacją w tej samej sesji,
z jawnym budżetem i pomiarem rzeczywistych zachowań. Test helpera nie dowodzi, że model
sam wybierze właściwy tryb. Nie uruchamiamy tej próby podczas designu.

## Poza zakresem i kwestie do sprawdzenia w planie

Poza zakresem: wielu równoległych workerów jednego featura, praca między hostami,
przepisywanie hcom upstream, nowa baza/scheduler/warstwa lease, OS sandbox,
automatyczna akceptacja i migracja aktywnych feature’ów. Instalacja bez MCP i migracja
konfiguracji pozostają w F-W22; F-W23 nie powiela ich w osobnym instalatorze.

Do ustalenia technicznego: aktualny stan F-W22 i wspólny punkt routingu; adapter
kontraktu/raportu F-W20 do hcom; zgodność helperów recovery z wieloma repo; dostęp
wykonawcy do Git common dir i zależności na Linux/macOS; format i kompatybilność
prywatnego stanu oraz budżet próby. Nieweryfikowane właściwości pozostają pytaniami,
a nie przyjętymi gwarancjami. Nie ma obecnie dodatkowej decyzji produktowej blokującej
planowanie; istotne alternatywy ujawnione przez kod należy przedstawić przed implementacją.

Następny krok: `$feature-plan F-W23` w tym worktree.
