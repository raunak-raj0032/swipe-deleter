# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

---

## Project: SwipeDeleter

Tinder-style photo culling app for iOS and Android. Users pick a photo selection strategy, then swipe right to keep or left to delete photos from their device library.

## Commands

```bash
npx expo start          # start dev server (scan QR with Expo Go on a physical device)
npx tsc --noEmit        # typecheck — run before marking any task done
npx expo lint           # lint
```

> Simulators have no real photos. Always test on a physical device.

## Architecture

### Route structure

Routes live in `app/` (not `src/app/`):

| File | Screen |
|------|--------|
| `app/_layout.tsx` | Root layout — `GestureHandlerRootView` wraps `Stack`. Must be here or gestures silently fail on Android. |
| `app/index.tsx` | HomeScreen — mode picker + filter form + "Start Culling" button |
| `app/swipe.tsx` | SwipeScreen — card-stack swipe UI |
| `app/results.tsx` | ResultsScreen — session summary + batch delete trigger |

Navigation flow: `index → /swipe?assetIds=[…] → /results?kept=N&pendingDeleteIds=[…] → index`. Only asset IDs are passed between screens (Asset objects are not serialisable); screens reconstruct `new Asset(id)` instances.

### Source layout

```
src/
  types.ts               # FilterParams, FilterMode, SwipeDecision, PhotoDecision
  lib/
    mediaQuery.ts        # All 5 Query strategies using expo-media-library Query class
    trash.ts             # Asset.delete() in chunks of 500, returns {succeeded, failed}
  hooks/
    useMediaLibrary.ts   # usePermissions() wrapper + loadAssets() / loadAlbums()
    useSwipeSession.ts   # decisions list; queue / keptAssets / pendingDeletes derive from it
    useTrash.ts          # batchDelete() with isDeleting flag
  components/
    SwipeCard.tsx        # Pan gesture + Reanimated animated card; loads AssetInfo async on mount
    CardStack.tsx        # Renders top 3 cards with z-order and behind-card scale animation
    SwipeOverlay.tsx     # KEEP/DELETE labels driven by translateX SharedValue
    ActionButtons.tsx    # Undo / Delete / Keep tap targets
    ProgressBar.tsx
    ReviewSummary.tsx    # Confirmation step before anything is deleted
    FilterForm/          # One component per filter mode (RandomNForm, AlbumForm, DateRangeForm, SizeForm, MonthYearForm)
```

### expo-media-library v58 API (new class-based API)

This is **not** the old `getAssetsAsync` / `deleteAssetsAsync` API. Key points:

- **Querying**: `new Query().eq(AssetField.MEDIA_TYPE, MediaType.IMAGE).limit(50).exe()` → `Asset[]`
- **Asset info**: `asset.getInfo()` → `AssetInfo` (has `uri`, `filename`, `creationTime` in milliseconds)
- **Albums**: `Album.getAlbumsMetadata()` → `AlbumMetadata[]` (has `id`, `title`); `Album.get(title)` → `Album | null`
- **Deletion**: `Asset.delete(assets)` (static) deletes a batch with one system dialog. iOS moves photos to Recently Deleted; **Android deletes them permanently**
- `creationTime` and query `gte/lte` on `AssetField.CREATION_TIME` use **milliseconds**. The library docs say seconds, but the native code on both platforms uses milliseconds (checked in v58.0.15)

### Swipe animation

`SwipeCard` uses `react-native-gesture-handler` v3 `Gesture.Pan()` + `react-native-reanimated` v4. Cards are given `key={asset.id}` so React remounts on asset change — no manual shared value reset needed. `behindProgress: SharedValue<number>` is passed to the top card and drives the scale of the card behind it in `CardStack`.

### Deletion flow

Deletions are **not** executed on each swipe. `useSwipeSession` records decisions, and `ReviewSummary` (shown in `SwipeScreen` after the last photo or "Finish now") asks the user to confirm or undo. Only then does `ResultsScreen` call `batchDelete()`, which deletes in chunks of 500 with one system dialog per chunk. A declined dialog deletes nothing from that chunk and can be retried.

### Permissions

`usePermissions()` from `expo-media-library` is called in `HomeScreen`. Permission is requested on first "Start Culling" tap if not already granted. iOS 14+ limited-access mode is handled gracefully (the queue contains only the granted subset).
