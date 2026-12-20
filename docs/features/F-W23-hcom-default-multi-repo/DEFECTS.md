# F-W23 — zbiorcza lista ustaleń

| ID | Priorytet/skutek | Dowód | Status |
| --- | --- | --- | --- |
| R23-P01 | Zły moment kontroli HEAD może odrzucić poprawną dostawę | review01, test dispatch vs receipt | resolved w 52a0678 |
| R23-P02 | PARTIAL bez sidecaru nie może blokować odzyskania sesji | review01, test blocked/resume | resolved w 52a0678 |
| R23-P03 | Mapa nie może rozszerzać scope rundy | review01, ujemne testy korelacji/escape | resolved w 52a0678 |
| R23-I01 | Opis Bridge envelope sugerował identyczny format hcom | review instrukcji, README multi-repo | resolved w 5433735 |
| R23-V01 | Test sprawdzał dawny nagłówek zamiast wspólnej sekcji wykonawcy | test_workflow_distribution, 3 subtesty FAIL | poprawione; 17/17 PASS |
| R23-V02 | Pełne kontrole starego instalatora nie mogą obserwować wszystkich procesów hosta | npm test: setup/bridge-project ACTIVE_USE_UNKNOWN; 2 Python CodexHost | odtworzone na czystym klonie 97e2888, ten sam ACTIVE_USE_UNKNOWN; ograniczenie hosta, nie lokalny PASS; pełna regresja dystrybucji 4c22a80 zaliczona na CI50619102169 |

| R23-U01 | P2: existing planned hcom feature cannot adopt the new workflow when a project Bridge pin exists but no hcom state/Bridge feature binding exists | Supported switch returns SWITCH_REQUIRES_BRIDGE; hcom_upgrade dry plan returns UPGRADE_SOURCE_MISSING; no writes | open; follow-up lock-only upgrade must preserve history, check absent execution and project binding; do not create fake state or edit locks |

Lista nie jest zgodą na pominięcie AC. Braki pilota zachowujemy jako unverified.
