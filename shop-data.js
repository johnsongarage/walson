// 왈슨 멍카페 가게 배치 — 관리자 모드 [배치]에서 옮기고 [저장]하면 이 파일이 바뀐다(main 커밋), azit.html?shop=cafe가 읽는다.
// 2026-12-08 가르시아 "관리자 모드인 내가 에셋 위치 변경하고 저장할 수 있게". furn·top: 바닥 칸 i·j + 가로 w(방 점) · board·bell: 벽 u·h + 크기 · bar·slot: 사장·손님 자리 칸.
window.WALSON_SHOP = {
  "furn": {
    "counter": {
      "i": 19,
      "j": 42.3,
      "w": 151
    },
    "rope": {
      "i": 7.9,
      "j": 64,
      "w": 60
    },
    "beans": {
      "i": 92.6,
      "j": 42.5,
      "w": 26
    }
  },
  "top": {
    "callbell": {
      "i": 52,
      "j": 42,
      "w": 9
    },
    "coffee": {
      "i": 22.6,
      "j": 19.9,
      "w": 50.2
    }
  },
  "board": {
    "u": 2,
    "h": 98,
    "w": 68.4
  },
  "bell": {
    "u": 68,
    "h": 90,
    "sz": 24
  },
  "bar": [
    27,
    23
  ],
  "slot": [
    [
      44,
      63
    ],
    [
      62,
      63
    ],
    [
      80,
      63
    ]
  ],
  "at": {
    "head": [
      128,
      264
    ],
    "tail": [
      72,
      238
    ],
    "door": [
      101.7,
      204.4
    ]
  },
  "room": {
    "scale": {
      "record_player": 2,
      "table_small": 1.6,
      "scroll_dogslife": 1.55,
      "neon_chihuahua": 1.5
    },
    "pos": {
      "card0": {
        "wall": "R",
        "u": 68.7,
        "h": 49.7
      },
      "card1": {
        "wall": "R",
        "u": 79.5,
        "h": 79
      },
      "plant": {
        "i": 11.9,
        "j": 39.6
      },
      "shelf": {
        "wall": "L",
        "u": 46,
        "h": 45.5
      },
      "garland": {
        "corner": 1
      },
      "palframe": {
        "wall": "R",
        "u": 69.3,
        "h": 78.3
      },
      "neon_chihuahua": {
        "wall": "L",
        "u": 18,
        "h": 69.5
      },
      "daisy": {
        "i": 3.4,
        "j": 40.8
      },
      "cactus": {
        "i": 82.7,
        "j": 42.4
      },
      "hanging_plant": {
        "wall": "L",
        "u": 51.5,
        "h": 115
      },
      "frame_dog": {
        "wall": "R",
        "u": 78.7,
        "h": 53.2
      },
      "kitchen_chef": {
        "i": 44.9,
        "j": 12.7
      },
      "hood_chef": {
        "wall": "R",
        "u": 43.8,
        "h": 57.3
      },
      "record_player": {
        "i": 89.6,
        "j": 12.9
      }
    },
    "theme": "night",
    "turn": {
      "sign_snack": "L"
    },
    "floor": {
      "m": "carpet",
      "h": 89,
      "t": 0.3
    },
    "kit": {
      "L:0,3": "door"
    }
  }
};
