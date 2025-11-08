---
type: exhaustive
order: 2
solverKey: breadthFirstSearch
friendlyName: Breadth First Search (Exhaustive)
defaults:
  evaluatingDetailLevel: 2
  maxEvaluatingDetailLevel: 2
---

# Breadth First Search (Exhaustive)

Algoritma ini mengeksplor **semua** rute Traveling Salesman Problem (TSP) secara **melebar** (level demi level). Hasilnya identik dengan Depth First Search (DFS) brute force—dijamin menemukan rute terbaik—bedanya urutan enumerasi state: BFS memperluas semua partial-path pada kedalaman _k_ sebelum melanjutkan ke kedalaman _k+1_.

> **Catatan kompleksitas:** Sama seperti DFS brute force, BFS juga tumbuh secara faktorial sehingga cepat menjadi tidak praktis saat jumlah titik besar.

## Sketsa Algoritma

1. Mulai dari titik awal (elemen pertama pada daftar titik).
2. Masukkan state awal `(path=[start], visited=∅)` ke dalam antrian.
3. Selama antrian tidak kosong:
   1. Keluarkan satu state.
   2. Jika semua titik sudah dikunjungi, tutup rute kembali ke awal dan hitung biaya.
   3. Jika belum, untuk setiap titik yang tersedia:
      - Buat state baru dengan menambahkan titik tersebut ke `path` dan `visited`,
      - Masukkan state baru ke antrian.

## Implementasi (ringkas)

```javascript
const bfs = async (points) => {
  const start = points.shift();
  const pointsSet = new Set(points);

  const queue = [{ path: [start], visited: new Set() }];
  let bestCost = null, bestPath = null;

  while (queue.length) {
    const { path, visited } = queue.shift();
    const available = setDifference(pointsSet, visited);

    if (!available.size) {
      const backToStart = [...path, path[0]];
      const cost = pathCost(backToStart);
      if (bestCost === null || cost < bestCost) {
        bestCost = cost; bestPath = backToStart;
      }
      continue;
    }

    for (const p of available) {
      const nextVisited = new Set(visited); nextVisited.add(p);
      const nextPath = path.slice(); nextPath.push(p);
      queue.push({ path: nextPath, visited: nextVisited });
    }
  }

  return [bestCost, bestPath];
};
