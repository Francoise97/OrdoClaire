# Annexe A — Guide d'enregistrement des 51 segments audio (FR / Éwé / Kabyè)

Conformément à l'Annexe A du cahier des charges, OrdoClaire assemble dynamiquement **17 segments audio × 3 langues = 51 fichiers MP3**.

> [!IMPORTANT]
> Les propositions en **éwé** et **kabyè** ci-dessous sont des **brouillons de travail** à faire relire, corriger et valider par des locuteurs natifs (et idéalement un soignant bilingue) avant enregistrement final (cf. analyse des risques p.8 du cahier des charges).

## Tableau des 17 segments

| N° | Clé (`segment_key`) | Français (`fr`) | Éwé (`ee` — à valider par locuteur natif) | Kabyè (`kbp` — à valider par locuteur natif) | Nom de fichier |
| --- | --- | --- | --- | --- | --- |
| 1 | `action_take` | Prends | Xɔ / No | Kpaɣ / Nya | `action_take.mp3` |
| 2 | `qty_half_tab` | un demi-comprimé | atike-ku afã | pɩyɛ hɔɔlaɣ / tɔm fɩtɩyɩ hɔɔlaɣ | `qty_half_tab.mp3` |
| 3 | `qty_1_tab` | un comprimé | atike-ku ɖeka | tɔm fɩtɩyɩ kʊɖʊmʊʊ | `qty_1_tab.mp3` |
| 4 | `qty_2_tab` | deux comprimés | atike-ku eve | tɔm fɩtɩyɩ naalɛ | `qty_2_tab.mp3` |
| 5 | `qty_3_tab` | trois comprimés | atike-ku etɔ̃ | tɔm fɩtɩyɩ naadozo | `qty_3_tab.mp3` |
| 6 | `qty_1_caps` | une gélule | atike-gɛluli ɖeka | kɔyɛ lɔɔɖɛ kʊɖʊmɖɩyɛ | `qty_1_caps.mp3` |
| 7 | `qty_2_caps` | deux gélules | atike-gɛluli eve | kɔyɛ lɔɔɖɛ naalɛ | `qty_2_caps.mp3` |
| 8 | `qty_1_spoon` | une cuillère | gatsi ɖeka | kʊyɛrɩ kʊɖʊmɖɩyɛ | `qty_1_spoon.mp3` |
| 9 | `qty_2_spoon` | deux cuillères | gatsi eve | kʊyɛrɩ naalɛ | `qty_2_spoon.mp3` |
| 10 | `qty_drops` | les gouttes prescrites | atike-tɔtɔ siwo ɖɔkta ŋlɔ | kɔyɛ sʊtɩwaɣ wena ɖɔkɔtɔ yɔɔdɩa | `qty_drops.mp3` |
| 11 | `slot_morning` | le matin | ŋdi me | tɛɛŋ / tɛnɛɛ | `slot_morning.mp3` |
| 12 | `slot_noon` | à midi | ŋdɔ me | wɩsɩ ɖɩɣa | `slot_noon.mp3` |
| 13 | `slot_evening` | le soir | fiẽ me | ɖanaɣ / lɩmɩyɛ | `slot_evening.mp3` |
| 14 | `meal_before` | avant de manger, à jeun | hafi nàɖu nu, dɔme gbolo | pʊcɔ nɛ ŋtɔɔ, ɛzɩ ɖɔkɔtɔ yɔɔdʊʊ | `meal_before.mp3` |
| 15 | `meal_after` | pendant ou juste après le repas | le nuɖuɖu me loo emegbe | ŋtɔɔkɩ yaa ŋtɔɔ ŋtɛm | `meal_after.mp3` |
| 16 | `meal_any` | à n'importe quel moment | ɣeyiɣi ɖesiaɖe | alɩwaatʊ ndʊ tɩ-tɩŋa | `meal_any.mp3` |
| 17 | `warning_follow` | Suis le traitement pendant la durée indiquée par le soignant | Wɔ atike-ɖuɖu sia ɖe ŋkeke siwo ɖɔkta fia wò la | Ɖɔŋ kɔyɛ nzɩ tɛm wɩsɩ nzɩ ɖɔkɔtɔ wɩlɩ-ŋ | `warning_follow.mp3` |

## Combinaisons types à faire valider à l'oreille (Semaine 2)

1. `action_take` + `qty_1_tab` + `slot_morning` + `slot_noon` + `slot_evening` + `meal_after` + `warning_follow`
2. `action_take` + `qty_2_caps` + `slot_morning` + `slot_evening` + `meal_before` + `warning_follow`
3. `action_take` + `qty_1_spoon` + `slot_morning` + `slot_evening` + `meal_any` + `warning_follow`
4. `action_take` + `qty_drops` + `slot_morning` + `meal_any` + `warning_follow`

## Recommandations techniques d'enregistrement

- **Format** : MP3, mono, 44.1 kHz, 64 à 96 kbps (léger pour les réseaux mobiles 3G/4G au Togo).
- **Silence** : couper les blancs au début et à la fin (≤ 80 ms) pour que l'enchaînement soit naturel.
- **Volume** : normaliser à `-16 LUFS` pour éviter les écarts entre segments.
- **Dossier de dépôt** : `backend/storage/app/public/audio/{fr|ee|kbp}/{segment_key}.mp3` (ou directement via l'écran Admin `/admin/audio`).
- **Voix** : chaleureuse, débit légèrement posé, intelligible sur haut-parleur de smartphone d'entrée de gamme.
