import type { Metadata } from "next";
import { StackProvider } from "@teamsparta/stack-core";
import EmotionRegistry from "@/components/EmotionRegistry";
import "@teamsparta/stack-core/style.css";

export const metadata: Metadata = {
  title: "나의 할 일",
  description: "Stack 디자인 시스템으로 만든 Todo 앱",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <EmotionRegistry>
          <StackProvider
            breakpoints={{ mobile: 0, desktop: 768 }}
            theme="sccLight"
          >
            {children}
          </StackProvider>
        </EmotionRegistry>
      </body>
    </html>
  );
}
