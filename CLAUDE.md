# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> `@teamsparta/stack-*` 디자인 시스템과 Figma MCP를 활용해 UI를 구현할 때 반드시 따라야 하는 지침입니다.

---

## 1. 구현 시작 전 필수 확인

### 1-1. 컴포넌트 스펙은 반드시 Stack MCP로 조회한다

컴포넌트 props, import 방식, 사용 패턴을 임의로 추측하지 않는다.
구현 전 항상 아래 순서로 스펙을 확인한다.

```
1. list_components          → 사용할 컴포넌트 이름 정확히 확인
2. get_component_manifest   → 의존성 및 설치 필요 패키지 파악
3. get_docs_by_names        → props / 사용 예제 조회
```

### 1-2. Figma 디자인은 반드시 Figma MCP로 확인한다

Node ID를 받으면 아래 두 도구를 **항상 함께** 호출한다.

```
get_design_context(nodeId)  → 구조 / 색상 / 폰트 / 아이콘 파악
get_screenshot(nodeId)      → 시각적 레이아웃 확인 (필수)
```

Figma URL에서 Node ID 추출 방법:
```
URL: https://figma.com/design/:fileKey/:name?node-id=97-2111
→ nodeId: "97:2111"  (하이픈 → 콜론)
```

---

## 2. 패키지 설치 규칙

### 2-1. 반드시 --legacy-peer-deps 플래그를 사용한다

Stack 패키지는 `react@^16-18`을 peer dependency로 요구한다.
React 19 기반 프로젝트(Next.js 15+)에서는 플래그 없이 설치하면 오류가 발생한다.

```bash
npm install @teamsparta/stack-[패키지명] --legacy-peer-deps
```

### 2-2. emotion 패키지를 별도로 설치한다

emotion은 Stack의 peer dependency로, 자동 설치되지 않는다.
Stack 패키지 설치 시 항상 함께 설치한다.

```bash
npm install @emotion/react @emotion/styled @emotion/cache --legacy-peer-deps
```

### 2-3. 기본 설치 패키지 목록

프로젝트 시작 시 아래 패키지를 한 번에 설치한다.

```bash
npm install \
  @teamsparta/stack-core \
  @teamsparta/stack-tokens \
  @teamsparta/stack-text \
  @teamsparta/stack-flex \
  @teamsparta/stack-input \
  @teamsparta/stack-button \
  @teamsparta/stack-select \
  @teamsparta/stack-field-box \
  @teamsparta/stack-icons \
  @emotion/react \
  @emotion/styled \
  @emotion/cache \
  --legacy-peer-deps
```

---

## 3. Next.js App Router SSR 필수 설정

Stack 컴포넌트는 `@emotion/react` 기반이다.
SSR 설정 없이는 **모든 컴포넌트가 스타일 없이 렌더링된다.**
프로젝트 시작 시 아래 두 파일을 반드시 생성/수정한다.

### 3-1. EmotionRegistry 컴포넌트 생성

**`src/components/EmotionRegistry.tsx`** (신규 생성)

```tsx
"use client";

import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { useServerInsertedHTML } from "next/navigation";
import { useState } from "react";

export default function EmotionRegistry({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cache] = useState(() => {
    const c = createCache({ key: "css" });
    c.compat = true;
    return c;
  });

  useServerInsertedHTML(() => (
    <style
      data-emotion={`${cache.key} ${Object.keys(cache.inserted).join(" ")}`}
      dangerouslySetInnerHTML={{
        __html: Object.values(cache.inserted).join(" "),
      }}
    />
  ));

  return <CacheProvider value={cache}>{children}</CacheProvider>;
}
```

### 3-2. layout.tsx 수정

**`src/app/layout.tsx`** 에 아래 구조를 적용한다.
`EmotionRegistry` → `StackProvider` 순서를 반드시 지킨다.

```tsx
import { StackProvider } from "@teamsparta/stack-core";
import EmotionRegistry from "@/components/EmotionRegistry";
import "@teamsparta/stack-core/style.css";

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <EmotionRegistry>
          <StackProvider
            breakpoints={{ mobile: 0, desktop: 768 }} // 기본값 1024 → 프로젝트 breakpoint에 맞게 설정
            theme="sccLight"                           // sccLight | sccDark | 기타 테마
          >
            {children}
          </StackProvider>
        </EmotionRegistry>
      </body>
    </html>
  );
}
```

---

## 4. 컴포넌트 구현 규칙

### 4-1. import 방식을 반드시 지킨다

| 컴포넌트 | import 방식 |
|----------|-------------|
| `TextInput` | `import { TextInput } from "@teamsparta/stack-input"` |
| `Select` | `import * as Select from "@teamsparta/stack-select"` ← namespace |
| `FieldBox` | `import * as FieldBox from "@teamsparta/stack-field-box"` ← namespace |
| `Button` | `import { Button } from "@teamsparta/stack-button"` |
| `Text` | `import { Text } from "@teamsparta/stack-text"` |
| `FlexV2` | `import { FlexV2 } from "@teamsparta/stack-flex"` |
| `vars` | `import { vars } from "@teamsparta/stack-tokens"` |

### 4-2. 텍스트는 반드시 Text 컴포넌트를 사용한다

`<p>`, `<h1>`, `<span>` 등 raw HTML 태그에 인라인 스타일을 쓰지 않는다.
`Text` 컴포넌트의 `font` prop으로 타이포그래피를 적용한다.

```tsx
// ❌ 금지
<h1 className="text-[18px] font-bold text-[#0d0e11]">제목</h1>

// ✅ 올바른 방법
<Text as="h1" font="subTitle2" color={vars.text.primary}>제목</Text>
```

**Figma 폰트 → font 토큰 매핑**

| 크기/굵기 | font 토큰 |
|-----------|-----------|
| 18px Bold | `subTitle2` |
| 16px Bold | `subTitle3` |
| 15px Medium | `bodyM` |
| 14px Medium | `bodyCompact` |
| 13px SemiBold | `captionSb` |
| 13px Medium | `captionM` |

### 4-3. 레이아웃은 반드시 FlexV2를 사용한다

`<div className="flex ...">` 대신 `FlexV2` / `FlexV2.Column` / `FlexV2.Row`를 사용한다.
반응형 값은 `{ mobile: ..., desktop: ... }` 형태로 전달한다.

```tsx
// ❌ 금지
<div className="flex flex-col gap-5 md:flex-row">

// ✅ 올바른 방법
<FlexV2
  direction={{ mobile: "column", desktop: "row" }}
  gap={{ mobile: 20, desktop: 24 }}
>
```

### 4-4. Select 필드는 FieldBox와 함께 사용한다

Select에 라벨이 필요할 경우 `FieldBox.Root/Header/Label/Field` 패턴을 사용한다.
`Select.Trigger`에 `asChild`를 붙여 `FieldBox.Field`를 트리거로 사용한다.

```tsx
<Select.Root value={value} onValueChange={onChange}>
  <FieldBox.Root>
    <FieldBox.Header>
      <FieldBox.Label>기업 규모</FieldBox.Label>
    </FieldBox.Header>
    <Select.Trigger asChild>
      <FieldBox.Field
        rightAddon={<ArrowChevronDown size={20} color={vars.icon.quaternary} />}
      >
        <Select.Value placeholder="선택하세요" />
      </FieldBox.Field>
    </Select.Trigger>
  </FieldBox.Root>
  <Select.Content width="fit-trigger">
    {options.map((opt) => (
      <Select.Item key={opt.value} value={opt.value}>
        <Select.ItemText>{opt.label}</Select.ItemText>
      </Select.Item>
    ))}
  </Select.Content>
</Select.Root>
```

### 4-5. 색상은 반드시 vars 토큰을 사용한다

하드코딩 hex를 사용하면 테마(다크모드 등) 전환이 동작하지 않는다.

```tsx
// ❌ 금지
<FlexV2 background="#ffffff" />
<Text color="#0d0e11" />

// ✅ 올바른 방법
<FlexV2 background={vars.background.default} />
<Text color={vars.text.primary} />
```

**Figma hex → vars 토큰 매핑**

| Figma hex | vars 토큰 |
|-----------|-----------|
| `#0d0e11` | `vars.text.primary` |
| `#40414b` | `vars.text.secondary` |
| `#666874` | `vars.text.secondary` / `vars.text.tertiary` |
| `#a4a7b0` | `vars.text.quaternary` / `vars.icon.quaternary` |
| `#ffffff` | `vars.background.default` |
| `#f9f9fa` | `vars.background.subtle` |
| `rgba(0,53,102,0.15)` | `vars.line.nonClickable` / `vars.line.clickable` |

### 4-6. 아이콘은 Figma에서 확인 후 stack-icons에서 찾는다

`get_design_context` 결과에서 `📍Icon Component📍` 노드를 확인하고,
`@teamsparta/stack-icons`에서 이름을 검색해 사용한다.

```bash
# 아이콘 이름 탐색
node -e "const i = require('@teamsparta/stack-icons'); console.log(Object.keys(i).filter(n => /chevron/i.test(n)));"
```

```tsx
import { ArrowChevronDown } from "@teamsparta/stack-icons";

<ArrowChevronDown size={20} color={vars.icon.quaternary} />
```

---

## 5. 체크리스트

프로젝트 구현 전 아래 항목을 순서대로 확인한다.

- [ ] Stack MCP `get_docs_by_names`로 사용할 컴포넌트 스펙 조회 완료
- [ ] Figma MCP `get_design_context` + `get_screenshot` 호출 완료
- [ ] `--legacy-peer-deps`로 Stack 패키지 설치 완료
- [ ] `@emotion/react`, `@emotion/styled`, `@emotion/cache` 설치 완료
- [ ] `EmotionRegistry.tsx` 생성 완료
- [ ] `layout.tsx`에 `EmotionRegistry` → `StackProvider` 래핑 완료
- [ ] `StackProvider` breakpoints를 프로젝트 기준점에 맞게 설정 완료
- [ ] 모든 색상을 `vars.*` 토큰으로 사용 (하드코딩 hex 없음)
- [ ] 텍스트를 `Text` 컴포넌트 + `font` 토큰으로 적용
- [ ] 레이아웃을 `FlexV2`로 구성
- [ ] Select 필드에 `FieldBox` + `ArrowChevronDown` 아이콘 적용
