# F-W23 — lokalna dostawa do odbioru

Status: implementacja i ograniczony pilot zakończone; niezależne review kodu PASS.
Nie jest to odbiór użytkownika, publikacja ani migracja projektu. F-W22 odłożony.
Kandydat **feature-workflow 1.2.0-3011c94bf53c**; Bridge pozostaje 0.8.4.

## Dostarczone zachowanie

Nowa autoryzowana delegacja domyślnie wybiera hcom. Jawne preferencje, lokalne
wykonanie i historyczny transport/lock zachowane. Jeden parent/feature/sesja
Claude'a obsługuje mapowane repo, z izolacją i dowodami F-W20. Hash i korelacja
mapy, strict preflight baz przed zapisem i Git receipt po commitach chronią przed
przyjęciem niepełnego child pod czystym parentem. PARTIAL bez sidecaru pozostaje
rozliczalny/wznawialny, brak replay niepewnego dispatch. Nowe skille/pakiety obu ról
korzystają z jednego źródła zasad. Nie potrzeba zmiany schematu ani silnika MCP.

## Commity i review

- 97e2888 — brief;14377b1 — plan/autoryzacja.
- 50c75c8/5433735 — routing, instrukcje, kontrakt i przygotowanie pilota.
- 52a0678 — adapter i18 nowych regresji.
- 5d58ad9 — oba kandydackie pakiety; c51ec12 — review/ograniczenia hosta.
- [Review01](reviews/01-plan.md): plan PASS, R23-P01…03 zrealizowane.
- [Review02](reviews/02-implementation.md): niezależny kod/instrukcje PASS,
  dodatkowy report-only repair z wadliwego changed_scope do accepted bez nowej rundy.
- [Zbiorcza lista ustaleń](DEFECTS.md); [ledger integracji](execution/W23-03/01.md).

## Pokrycie AC

| AC | Dowód i granice |
| --- | --- |
| 01 | Native Codex sam wybrał hcom po zleceniu implementacji bez wskazania transportu; nowy przypięty bundle. Nie test odkrywania marketplace w TUI. |
| 02 | Niezależny przegląd10 scenariuszy instrukcji: explicit local/Bridge/no-delegation/planning-only/missing-hcom. Brak live prób wszystkich odmów klienta. |
| 03 | Instrukcje zachowania historii + regresje stanów/locków/uncertain prepare; stare registry i runtime piny niezmienione. |
| 04 | Pilot: agent przygotował izolowany child clone; źródło pozostało nietknięte. Worktree/submodule/external alias w automatycznych fixture F-W20/adaptera. |
| 05 | Trzy rzeczywiste rundy hcom w jednej sesji Claude'a; każda dostarczyła parent+child z poprawnym receipt. |
| 06 | Testy rzeczywistych Git fixture: child dirt/missing sidecar/reverted out-of-scope/read-only drift/hash/base/branch/escape odrzucane. |
| 07 | Rzeczywista kontrolowana korekta i kolejna runda zachowały sesję/checkouts. BLOCKED po częściowym commicie→resume udowodnione testem helpera, nie live awarią. |
| 08 | Pilot testował zestawy rewizji, końcowo16+18 testów i źródło bez zmian. Nie wykonywał merge; dependency-first procedura/helper F-W20 zweryfikowane regresjami. |
| 09 | Hcom125, multi-repo80, pakiety i state compatibility PASS. Pełne legacy instalatora ograniczone przez host — poniżej, nie full PASS. |
| 10 | Spójne bajty źródeł i obu pakietów, skille/linki PASS; F-W22 wykorzysta routing, jego migracja nie została zrealizowana. |

## Wyniki i ograniczenia walidacji

Build, packages:check, walidacja skilli, odsyłacze i diff --check PASS.
Wykonawca:125 hcom i80 multi-repo PASS. Niezależnie18 testów adaptera i report-only
repair PASS. Tooling140 PASS. Trzy rzeczywiste rundy: final16 parent+18 child unittest
PASS (także niezależny odczyt nadrzędnego koordynatora), normalny stop potwierdzony.

**Pełna regresja nie jest zielona na tym hoście.** JS:719 PASS/83 FAIL/8 skip.
Failures są w dwóch plikach starego instalatora; ACTIVE_USE_UNKNOWN odtworzono na
czystym klonie97e2888. Python:396 testów,5 failures (2 CodexHost odmowy instalatora,
3 asercje dawnego nagłówka). Asercje poprawiono, distribution17/17 ponownie PASS.
Kod legacy instalatora/silnika nie zmieniony. Nie obchodzono obserwacji procesów ani
nie przedstawiono niedostępnego sudo jako zaliczonej kontroli. Pełny przebieg na
hoście z dostępną obserwacją/CI pozostaje niepotwierdzony; publikacji/CI nie zlecono.

Pilot: Linux, hcom0.7.31, Claude2.1.332, native Codex coordinator. Brak dowodu dla
macOS, marketplace discovery/reload lub restartu klienta. Kontrolowana korekta
nie jest dowodem wykrywania ukrytego błędu. Startup Claude otrzymał automatyczne
wspomnienia osobistego pluginu (nie wykorzystane, nie kopiowane); izolacja kontekstu
nie była pełna. Koszt i łączna liczba approvals niezmierzone. Jedna interwencja trust;
standardowa eskalacja po bwrap. Nie zmieniano profili ani globalnych uprawnień.

## Dalej

Odbiór tej lokalnej dostawy. Merge, publikacja workflow i wybór nowej wersji dla
projektu to osobne czynności. Istniejące feature'y pozostają przy swoich bundle;
nie przepisujemy ich locków ani nie migrujemy aktywnej pracy. Nie uruchamiać F-W22
pod pretekstem instalacji F-W23. Zachować prywatne dowody pilota do końca odbioru.
