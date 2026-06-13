// src/app/layout.tsx
export const metadata = {
  title: "Mystery Message",
  description: "Send and receive anonymous messages",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <main>
      {children}
    </main>
  );
}
