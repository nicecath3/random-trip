---
name: RandomTrip
description: 지도 위 룰렛으로 뽑은 국내 여행지를 도로 표지판으로 걸어 보여주는 앱
colors:
  sign-blue: "#1d4fa0"
  sign-navy: "#143876"
  sign-tint: "#e8eef9"
  action-deep: "#0e2a5a"
  lane-yellow: "#f5c84b"
  ink: "#17191a"
  ink-sub: "#4d5357"
  ink-muted: "#5f656b"
  line: "#e1e4ea"
  line-strong: "#b8bfca"
  ground: "#f3f4f7"
  surface: "#ffffff"
  danger: "#b42318"
  map-fill: "#cdd5e1"
  map-hover: "#aebdd3"
typography:
  display:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(2.25rem, 4.4vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  title:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body-sub:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  lead:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
  caption:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
  map-label:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "20px"
    fontWeight: 700
  map-label-sm:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "10px"
    fontWeight: 600
  map-tooltip:
    fontFamily: "Pretendard Variable, Pretendard, sans-serif"
    fontSize: "12px"
    fontWeight: 700
rounded:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "18px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "28px"
  2xl: "40px"
components:
  button-spin:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "52px"
  button-spin-hover:
    backgroundColor: "{colors.action-deep}"
  button-primary:
    backgroundColor: "{colors.sign-navy}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.action-deep}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 18px"
    height: "44px"
  sign-tour:
    backgroundColor: "{colors.sign-blue}"
    textColor: "{colors.surface}"
    typography: "{typography.display}"
    rounded: "{rounded.lg}"
    padding: "28px 32px"
  sign-route:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "28px 32px"
  tab-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-sub}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 18px 0 14px"
    height: "44px"
  tab-pill-active:
    backgroundColor: "{colors.sign-blue}"
    textColor: "{colors.surface}"
  board-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "20px 22px"
  board-tile-passing:
    backgroundColor: "{colors.lane-yellow}"
  panel-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "20px 28px"
  place-link:
    textColor: "{colors.sign-blue}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "44px"
---

# Design System: RandomTrip

## Overview

**Creative North Star: "국도 표지판"**

뽑힌 목적지는 도로 표지판처럼 걸린다. 화면 전체는 서늘한 회색 바탕 위에 흰 레일과 흰 판, 1px 선으로 짜인 조용한 길 안내 체계이고, 그 안에서 채도가 높은 것은 국도 파랑 표지판 하나뿐이다. 헤더, 히어로, 같은 크기의 흰 카드 격자라는 여행 앱의 흔한 틀 대신, 왼쪽 레일(지도와 룰렛)과 오른쪽 패널(표지판, 날씨, 장소 안내판)이라는 길 찾기 구조를 쓴다.

색은 하나의 색상 계열(파랑)만 쓰고, 색 하나에 역할 하나를 준다. 노랑은 룰렛이 지금 지나가는 칸에만 잠깐 켜진다. 서체는 Pretendard 한 가족뿐이며 기울임꼴이 없다. 움직임은 룰렛 순간에 모여 있다: 표지판의 이름 슬롯이 후보 이름을 넘기다 한 번 내려앉아 걸리고, 노란 칸이 지도와 보드 위를 한 칸씩 건너간다.

사용자 피드백으로 확정된 거부: 녹색(파랑과 충돌), 갈색(낡아 보임), 두꺼운 키라인, 표지판 위의 장식 화살표(누를 수 있는 것처럼 보임).

**Key Characteristics:**
- 서늘한 회색 바탕 + 흰 판 + 1px 선, 채도는 파랑 표지판에만
- 색 하나에 역할 하나: 파랑 = 목적지·선택·링크·포커스, 남색 = 버튼, 노랑 = 룰렛이 지나가는 칸
- Pretendard 한 가족, 굵기로만 위계를 만든다
- 로딩은 글자가 아니라 실제 자리를 잡는 스켈레톤
- 래스터 이미지 없음: 지도는 SVG, 아이콘은 24px 격자 2px 선의 인라인 SVG 세트

## Colors

차분한 회청색 중립 위에 국도 파랑 하나가 서고, 노랑은 움직이는 순간에만 켜진다.

### Primary
- **국도 표지판 파랑** (sign-blue): 뽑힌 목적지 표지판의 면, 지도에서 선택된 지역, 활성 탭, 장소 링크 글자, 키보드 포커스 링, 보드 칸 hover 테두리. 흰 글자와 7.6:1.
- **표지판 남색** (sign-navy): 주 버튼의 면(레일의 전국 뽑기 버튼). 흰 글자와 11:1. 버튼 hover는 **심야 남색** (action-deep).
- **표지판 엷은 파랑** (sign-tint): 텍스트 선택 배경, 장소 링크 hover 면, 날씨 아이콘 바탕.

### Secondary
- **차선 노랑** (lane-yellow): 룰렛이 지나가는 칸 하나(지도 지역과 보드 타일)의 면. 면 전용이며 글자색으로 쓰지 않는다.

### Neutral
- **먹** (ink): 본문과 제목 글자, 지도 포커스 테두리, 지도 툴팁 바탕.
- **보조 먹** (ink-sub): 안내문, 탭 기본 글자, 날씨 설명. 바탕 위 7:1.
- **흐린 먹** (ink-muted): 주소·전화, 로고 부제, 날씨 항목 이름. 흰 위 6:1.
- **선** (line): 판 테두리, 목록 줄, 레일 경계.
- **진한 선** (line-strong): 보조 버튼·탭·칩·날짜 버튼 테두리, 결과 없음 점선, 스크롤바. 모두 글자로 알아보는 조작부라 선 대비(1.85:1)에 기대지 않는다.
- **바탕 회색** (ground): 페이지 바탕, 모바일 레일의 지도 액자.
- **흰 판** (surface): 레일, 카드, 목록판, 버튼 글자.
- **지도 면 / 지도 hover** (map-fill / map-hover): 선택 전 지역의 면과 hover 면. 지역 경계는 흰 1.2px 선.
- **경고 빨강** (danger): 날씨 오류 문구에만.

### Named Rules
**색 하나 역할 하나 규칙.** 파랑은 최종 목적지·선택·링크·포커스, 남색은 버튼, 노랑은 룰렛이 지나가는 칸. 파란 판은 시·군이 정해진 뒤에만 건다: 도를 뽑는 동안과 고른 도는 흰 판이다. 역할을 섞지 않는다. 버튼을 파랑으로 칠하거나 선택을 노랑으로 표시하지 않는다.

**한 색상 계열 규칙.** 녹색과 갈색은 쓰지 않는다. 새로운 상태가 필요하면 파랑 계열의 명도나 중립 회색으로 해결한다.

**노랑은 지나가는 것 규칙.** 차선 노랑은 룰렛이 도는 동안 한 번에 한 칸에만 켜지고, 멈추면 꺼진다. 정적인 강조나 배지에 쓰지 않는다.

## Typography

**Display Font:** Pretendard Variable (jsdelivr dynamic subset, 시스템 산세리프 대체)
**Body Font:** Pretendard Variable

**Character:** 한글 UI용 가변 산세리프 한 가족. 큰 이름은 굵고 자간을 좁혀(-0.035em) 표지판 글자처럼 단단하게, 본문은 600/400 굵기 차이로 위계를 만든다.

### Hierarchy
글자 크기는 모두 rem이라 브라우저 글자 크기 설정을 따른다(괄호는 기본 16px 기준). 토큰은 `app/styles/tokens.scss`의 `$text-*`.
- **Display** (700, clamp(2.25rem, 4.4vw, 3.5rem) = 36-56px, 1.1): 표지판의 지명. 모바일 clamp(1.875rem, 9vw, 2.5rem). 출발 전 표지판 "어디로 떠날까요?"는 Headline 크기.
- **Headline** (700, 2.5rem = 40px, 1, 숫자 고정폭): 날씨 기온.
- **Title** (700, 1.375rem = 22px): 도 보드 타일의 도 이름(모바일 Lead), 워드마크.
- **Lead** (500-600, 1.125rem = 18px): 표지판 부제, 날씨 값.
- **Body** (600, 1rem, 1.4): 장소 이름, 레일 버튼. 보조 본문 0.875rem 400(주소·전화, 타일 설명, 단계 표시, 장소 수).
- **Label** (600, 0.9375rem = 15px): 버튼, 탭, 칩, 안내문(500).
- **Caption** (500, 0.75rem = 12px): 날씨 항목 이름, 모바일 타일 설명, 단계 번호.
- **지도 글자** (SVG 좌표 단위라 지도와 함께 커진다): 전국 지도 도 이름 20, 세부 지도 시·군 이름 10, 세부 지도 툴팁 12.

### Named Rules
**한 가족 규칙.** Pretendard 외의 서체를 들이지 않는다. 기울임꼴은 쓰지 않는다. 위계는 크기와 굵기, 자간으로만 만든다.

**숫자는 고정폭 규칙.** 기온, 날씨 값, 전화번호, 날짜 버튼, 장소 수는 tabular-nums.

## Layout

데스크톱은 2단 격자: 왼쪽 360px 흰 레일(sticky, 화면 높이)에 워드마크, 남은 높이를 채우는 전국 지도(도 이름 표시), 맨 아래 보조 뽑기 버튼. 패널 맨 위에는 진행 단계(1 도 고르기, 2 시·군 고르기, 3 둘러보기, 지난 단계는 눌러서 그 단계로 돌아가는 버튼), 그 아래 표지판. 오른쪽 패널은 최대 1600px, 안쪽 여백 40px 48px 64px, 세로 간격 24px. 900px 이하에서 레일 300px, 768px 이하에서 레일이 위로 올라가고 내용이 아래로 쌓인다(레일 아래 1px 선).

도 보드는 3열 격자(간격 12px, 모바일 8px, 360px 이하 2열). 시·군 고르기는 1200px 이상에서 세부 지도와 칩 목록이 나란히(1.15fr : 1fr), 그보다 좁으면 지도 아래 칩 목록. 칩은 광역시 / 시 / 군으로 묶고 가나다순. 장소 목록은 한 장의 판 안에서 380px 최소 열로 자동 채움(넓은 화면 2-3열, 열 간격 40px). 간격은 8 / 12 / 16 / 20 / 28 / 40px 리듬을 주로 쓴다. 터치 대상은 최소 44px.

## Elevation & Depth

기본은 평평하다. 깊이는 회색 바탕과 흰 판의 명도 차, 1px 선으로 만든다. 그림자는 파랑 목적지 표지판 하나에만 있다: 표지판이 걸려 있다는 느낌을 주는 남색 기운의 아래쪽 그림자. 표지판이 걸리는 순간(settle) 판이 8px 위에서 내려앉는다. 지나가는 보드 칸은 2px 위로 뜬다.

### Shadow Vocabulary
- **표지판 걸림** (`box-shadow: 0 14px 32px -16px $sign-shadow`, rgba(20, 56, 118, 0.55)): 파랑 목적지 표지판에만.

### Named Rules
**그림자는 표지판만 규칙.** 카드, 목록판, 버튼, 타일에는 그림자를 주지 않는다. 판은 1px 선으로 구분한다.

## Shapes

부드럽지만 단정한 모서리. 버튼과 입력은 10px, 룰렛 버튼과 보드 타일·날씨 아이콘 바탕은 14px, 표지판·카드·목록판·지도 액자는 18px. 탭만 완전한 알약(999px)이다. 스켈레톤 막대 6px, 링크 hover 면과 표지판 픽토그램 사각 10px. 칩과 날짜 버튼도 탭과 같은 알약이다.

표지판의 안쪽 키라인은 1.5px 선 하나(outline, 안쪽으로 8px, 모바일 6px)로만 남긴다: 파랑 표지판은 흰색 40%($sign-keyline), 흰 표지판은 line 색. 점선 판은 결과 없음·오류 상태에만 쓴다(표지판에는 쓰지 않는다).

## Components

### Buttons
남색 판 하나로 말하는 버튼. 단정하고 무게가 있다.
- **Shape:** 10px 모서리(룰렛 버튼은 14px).
- **주 버튼은 단계마다 하나:** 출발 전에는 레일의 "전국에서 뽑기", 도를 고른 단계에서는 표지판의 "시·군 뽑기"만 남색이다. 도를 고른 뒤 레일 버튼("전국에서 다시 뽑기")은 보조 버튼 모양으로 바뀐다. 결과 표지판의 버튼({도} 안에서 다시 뽑기, 직접 고르기, 링크 복사)은 보조 버튼. 도를 다시 고를 때는 레일 버튼이나 왼쪽 지도를 쓴다.
- **레일 뽑기 버튼:** 출발 전에는 남색 면과 흰 글자(hover 심야 남색), 도를 고른 뒤에는 흰 면과 line-strong(hover 남색 선·글자). Body 글자, 높이 52px(모바일 48px), 14px 모서리. "전국에서 뽑기" / 도를 고른 뒤 "전국에서 다시 뽑기" / 도는 동안 "돌아가는 중"(누를 수 없음, 포커스는 유지, 아이콘 회전).
- **동사:** 뽑는 행동은 모두 "뽑기", 직접 고르는 행동은 "고르기"로 쓴다.
- **보조 버튼:** 흰 면, line-strong 1px 테두리, 먹 글자. hover에 테두리와 글자가 남색으로.
- **Hover / Focus:** 면이 심야 남색으로(0.15s). 키보드 포커스는 파랑 2px 외곽선, 2px 떨어져서. 모바일에서 버튼 묶음은 폭을 나눠 가진다.

### Chips (카테고리 탭, 시·군 칩, 날짜 버튼)
- **Style:** 알약형, 높이 44px, 흰 면, line-strong 테두리, Label 600, 탭 아이콘 18px. 시·군 칩은 먹 글자, 탭·날짜는 보조 먹.
- **State:** 탭·날짜 활성은 파랑 면·파랑 테두리·흰 글자, 받아 둔 탭에는 장소 수를 붙인다. 시·군 칩은 룰렛이 지나가면 차선 노랑, 지도와 서로 가리키면(hover·포커스) 테두리와 글자가 파랑. 모바일에서 탭과 날짜가 폭을 나눈다.

### Cards / Containers
- **Corner Style:** 18px.
- **Background:** 흰 판 위에 line 1px 테두리.
- **Shadow Strategy:** 없음(Elevation 참고).
- **Internal Padding:** 날씨 카드 20px 28px(모바일 16px 18px), 목록판 4px 28px(모바일 4px 16px).
- **위치 지도:** 결과 화면에서 날씨 카드 오른쪽(900px 이하에서는 아래)에 300px 흰 판, "{도} 안 위치" 제목과 보기 전용 세부 지도. 뽑힌 시·군만 파랑으로 칠하고 그 이름만 단다(칸이 작으면 칸 위 말풍선).
- **날씨 카드:** 위쪽 머리줄(h3 "{시·군} 날씨" + 날짜 버튼 5개: 오늘, 내일, "목 10일" 식, 아래 1px 선), 몸통은 아이콘 64px 사각(엷은 파랑 바탕 위 파랑 선 아이콘, OpenWeather 코드를 앱 아이콘으로 바꿔 씀) + 기온 Headline + 설명, 오른쪽에 4열 dl 세부값(모바일 2열). 오늘의 최고·최저는 현재 값과 오늘 예보를 합쳐 구한다.
- **장소 목록판:** 목록 위에 "{시·군} {종류} N곳". 한 장의 판을 1px 줄로 나눈 안내판. 줄마다 장소 이름(Body, 한 줄 말줄임), 주소(지역 이름을 뺀 뒷부분, 두 줄까지), 누르면 걸리는 전화번호(밑줄), 오른쪽 끝에 파랑 "지도 보기" 링크(높이 44px, hover 시 엷은 파랑 면, 외부 링크 아이콘).
- **오류:** 서버 원문은 보여 주지 않고 안내 문장으로 바꾼다. 다시 해서 나아질 수 있을 때만 "다시 시도" 버튼(44px).

### Inputs / Fields
- 글자 입력칸은 없다. 날짜는 입력칸 대신 알약 버튼 5개(Chips 참고).

### Navigation (레일)
- 흰 레일, 오른쪽 1px 선, 안쪽 여백 28px, 세로 간격 20px. 워드마크 "RandomTrip"(Title, 자간 -0.03em, h1) + 부제 500 muted. 데스크톱 지도는 액자 없이 레일의 남은 높이를 채우고(최대 640px), 모바일은 회색 액자(18px 모서리, 안쪽 12px) 안에서 최대 200px.

### 도 보드 타일
- 흰 면, line 1px, 14px 모서리, 최소 높이 112px(모바일 88px), 안쪽 20px 22px. 도 이름 22px 700 + 설명 14px 보조 먹.
- hover: 테두리와 이름이 파랑. 룰렛이 지나가는 칸: 면과 테두리가 차선 노랑, 2px 위로. 도는 중에는 progress 커서.

### 지도 (전국·세부)
- 지역 면 map-fill, 흰 1.2px 경계, hover map-hover, 룰렛이 지나가는 지역 차선 노랑, 선택된 지역 국도 파랑. 전국 지도는 키보드로 누를 수 있고 포커스는 먹색 점선 테두리(2.5px). 도 이름을 짧게 쓴다(경기, 강원…).
- 세부 지도는 마우스·터치 전용(aria-hidden)이고 키보드·화면낭독기는 칩 목록을 쓴다. 칸 안에 들어가는 시·군에만 이름을 쓰고, 나머지는 가리킬 때 먹 바탕 툴팁. 터치는 첫 탭에 이름을 보여 주고 두 번째 탭에 고른다. 본토에서 멀리 떨어진 작은 섬은 그리지 않아 본토가 크게 보인다. 모양 데이터는 세부 지도를 열 때 받는다(그동안 스켈레톤 판).

### 스켈레톤
- 실제 자리 크기를 잡는 회색 막대(6px 모서리, 바탕 #e7eaf0, 지나가는 빛 #f2f4f8), 빛이 1.4초 주기로 한 번씩 지나간다. 움직임 줄이기 설정에서는 정지한 회색 면. 장소 줄(이름·주소·링크 자리)과 날씨(아이콘·기온·세부값 자리)에 쓴다.

### 도로 표지판 (Signature Component)
결과 패널 맨 위에 걸리는 판. 세 가지 상태가 있다. 판 아래(foot)에 그 단계의 버튼이 붙는다.
- **출발 전(blank):** 흰 판(route와 같은 면과 키라인), "어디로 떠날까요?"(Headline 크기). 두 번 뽑는다는 안내만 둔다(뽑기는 레일 버튼).
- **경로(route):** 흰 판. 도를 뽑는 동안 이름 슬롯이 도 이름을 넘기고, 멈추면 고른 도가 그대로 걸린다. 시·군을 뽑는 동안에도 흰 판(부제에 도). 버튼: 시·군 뽑기(남색) 하나. 도는 동안에도 안내 문구와 버튼 자리는 그대로 두고 이름만 넘어간다(버튼은 "돌아가는 중", 누를 수 없음).
- **목적지(tour):** 국도 파랑 면, 흰 글자, 안쪽 흰 키라인, 걸림 그림자, 왼쪽에 52px 흰 픽토그램 사각(파랑 핀, 모바일 40px). 시·군이 정해졌을 때만. 버튼: {도} 안에서 다시 뽑기, 시·군 직접 고르기, 링크 복사.
- **움직임:** 이름이 바뀔 때마다 위에서 0.14초 동안 떨어지며 나타나고(flip), 멈추면 판 전체가 8px 위에서 0.55초 동안 내려앉는다(settle, 흰 판·파란 판 모두). 이징 cubic-bezier(0.16, 1, 0.3, 1). 움직임 줄이기 설정에서는 둘 다 꺼진다.
- **룰렛 시간:** 칸 수와 상관없이 3.6초(칸이 12개보다 많으면 한 바퀴, 아니면 두 바퀴), 처음엔 빠르고 끝으로 갈수록 느려진다. 중간에 멈추는 기능은 없다. 움직임 줄이기 설정에서는 결과 칸만 켜고 0.7초 뒤 확정.
- **알림과 포커스:** 결과가 정해지면 화면에 안 보이는 상태 영역(role=status)이 "강원특별자치도 홍천군이 뽑혔어요"처럼 읽어 준다. 누른 버튼이 사라지는 경우에만 포커스를 표지판 제목으로 옮긴다(시·군 뽑기 버튼은 도는 동안에도 남아 있어 포커스를 그대로 둔다). 도 목록이 보이는 동안 전국 지도는 탭 순서에서 빠진다(같은 선택의 중복).
- **룰렛 중:** 지나가는 칸 말고 보드 타일과 시·군 칩은 50% 흐리게, 커서는 progress. "돌아가는 중"은 룰렛을 시작한 쪽 버튼에만(전국 룰렛은 레일, 시·군 룰렛은 표지판). 노랑 칸은 바로 켜지고 꺼질 때만 흐려진다.
- **도 이름:** 표시 이름은 현행 공식 명칭(강원특별자치도, 전북특별자치도). 카카오·날씨 조회 문자열은 주소 체계 그대로 둔다.
- **기록:** 도나 시·군이 정해질 때마다 주소(?p=도&c=코드)가 방문 기록에 하나씩 쌓여 브라우저 뒤로가기로 이전 선택에 돌아간다.

## Do's and Don'ts

### Do:
- **Do** 최종 목적지·선택·링크·포커스는 국도 파랑, 주 버튼은 표지판 남색으로 칠한다. 도 단계의 표지판은 흰 판.
- **Do** 차선 노랑은 룰렛이 지나가는 칸 하나의 면에만 쓴다(지도와 보드 동시에).
- **Do** 판은 흰 면 + 1px line 테두리 + 18px 모서리로 만들고, 바탕은 회색으로 둔다.
- **Do** 로딩은 실제 레이아웃 자리를 잡는 스켈레톤으로 보여준다.
- **Do** 아이콘은 24px 격자, 2px 선, 둥근 끝의 인라인 SVG 세트에서 가져온다(날씨 아이콘 포함).
- **Do** 글자 크기는 `$text-*` rem 토큰으로 쓴다.
- **Do** 모든 움직임에 prefers-reduced-motion 대체를 둔다.

### Don't:
- **Don't** 녹색이나 갈색을 쓰지 않는다(사용자 피드백으로 제거됨).
- **Don't** 표지판에 장식 화살표를 넣지 않는다. 누를 수 없는 것이 누를 수 있어 보이면 안 된다.
- **Don't** 표지판 키라인을 두껍게 하거나 여러 겹으로 만들지 않는다. 1.5px 선 하나.
- **Don't** 로딩을 "불러오는 중..." 같은 글자로만 표시하지 않는다.
- **Don't** 표지판 외의 요소에 그림자를 주지 않는다.
- **Don't** 래스터 이미지나 다른 서체를 들이지 않는다.
