// 왈슨 멍카페 가게 배치 — 관리자 모드 [배치]에서 옮기고 [저장]하면 이 파일이 바뀐다(main 커밋), azit.html?shop=cafe가 읽는다.
// 2026-12-08 가르시아 "관리자 모드인 내가 에셋 위치 변경하고 저장할 수 있게". furn·top: 바닥 칸 i·j + 가로 w(방 점) · board·bell: 벽 u·h + 크기 · bar·slot: 사장·손님 자리 칸.
window.WALSON_SHOP = {
  "furn": {
    "counter": {
      "i": 18.7,
      "j": 44.9,
      "w": 151
    },
    "rope": {
      "i": 6.8,
      "j": 64.4,
      "w": 60
    },
    "beans": {
      "i": 88.6,
      "j": 43.1,
      "w": 26
    }
  },
  "top": {
    "coffee": {
      "i": 23.4,
      "j": 38.2,
      "w": 27.8
    },
    "pos": {
      "i": 45,
      "j": 39,
      "w": 28
    },
    "callbell": {
      "i": 48.8,
      "j": 38.8,
      "w": 9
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
      60,
      232
    ]
  },
  "room": {
    "scale": {
      "record_player": 2,
      "table_small": 1.6,
      "scroll_dogslife": 1.55,
      "neon_chihuahua": 1.2
    },
    "pos": {
      "card0": {
        "wall": "R",
        "u": 88.7,
        "h": 72.7
      },
      "card1": {
        "wall": "R",
        "u": 81.7,
        "h": 92.7
      },
      "plant": {
        "i": 7.9,
        "j": 40.6
      },
      "shelf": {
        "wall": "L",
        "u": 47,
        "h": 66
      },
      "keyhook": {
        "wall": "L",
        "u": 46,
        "h": 45
      },
      "cafe_cup": {
        "shelf": 41
      },
      "treat_jar": {
        "shelf": 40
      },
      "neon_chihuahua": {
        "wall": "L",
        "u": 16,
        "h": 64.5
      },
      "hanging_plant": {
        "wall": "L",
        "u": 4,
        "h": 113.5
      },
      "frame_dog": {
        "wall": "L",
        "u": 35.2,
        "h": 90.2
      },
      "kitchen_chef": {
        "i": 40,
        "j": 12
      },
      "hood_chef": {
        "wall": "R",
        "u": 41,
        "h": 57
      },
      "table_small": {
        "i": 91.2,
        "j": 22.7
      },
      "coffee_cup": {
        "shelf": 42
      }
    },
    "theme": "night",
    "turn": {
      "sign_snack": "L"
    },
    "floor": null,
    "kit": {
      "L:0,3": "door",
      "R:2,0": "big"
    }
  }
};
