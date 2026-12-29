# Semi-Realistic GLB Import Guide — ДАЛА БАТЫРЛАРЫ 3D

Движок `src/assets.js` уже поддерживает загрузку любых скелетных `.glb`-моделей с `AnimationMixer` и костными сокетами оружия.

## Целевые файлы для замены (Этап 1: Қабанбай батыр + Арена 1)
| Назначение | Путь в проекте | Рекомендуемый бюджет |
|---|---|---|
| Қабанбай батыр (A-pose, Mixamo rig) | `assets/models/heroes/kabanbai.glb` | 10 000–20 000 tris, текстура 1K WebP/PNG |
| Сабля Қылыш (отдельный меш) | `assets/models/weapons/kylysh_kabanbai.glb` | 1 500–3 500 tris |
| Щит Қалқан (отдельный меш) | `assets/models/weapons/kalkan_kabanbai.glb` | 1 500–3 500 tris |
| Степной враг (A-pose, Mixamo rig) | `assets/models/enemies/steppe_raider.glb` | 6 000–12 000 tris |
| Национальная юрта (Киіз үй) | `assets/models/buildings/kazakh_yurt.glb` | 4 000–10 000 tris |

## Обязательные анимации (Mixamo / Blender NLA -> glTF `.glb`)
При экспорте в `.glb` сохраняйте имена клипов (либо обновите массив кандидатов в `src/game.js`):
- `Idle`
- `Running_A` / `Run` / `Walking_A`
- `1H_Melee_Attack_Slice_Horizontal` / `Slash`
- `1H_Melee_Attack_Slice_Diagonal` / `Slash_2`
- `2H_Melee_Attack_Spin` / `Heavy_Attack`
- `Blocking` / `Block`
- `Dodge_Forward` / `Dodge`
- `Jump_Full_Short` / `Jump`
- `Hit_A` / `Hit`
- `Death_A` / `Death`
- `Cheer` / `Victory`

## Костные сокеты оружия
`src/assets.js` автоматически ищет кость руки:
- Правая рука: `handslot.r`, `handslotr`, `hand.r`, `handr` (для Mixamo можно добавить `mixamorigRightHand` / `RightHand`).
- Левая рука: `handslot.l`, `handslotl`, `hand.l`, `handl` (`mixamorigLeftHand` / `LeftHand`).

## Рекомендуемые настройки экспорта
- Формат: `glTF Binary (.glb)` (Y-up, forward `+Z`, без Draco/meshopt воркеров для максимальной совместимости с Android WebView).
- Материалы: `Principled BSDF` -> PBR (`Base Color`, `Normal`, `Roughness`, `Metallic`).
- Стопы персонажа на `y = 0` (`src/assets.js` также выравнивает `Box3.min.y` автоматически).
