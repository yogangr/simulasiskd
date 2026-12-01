import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
const f = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '600', '800'] });
export const metadata = { title: 'Latihan CPNS', description: 'Latihan soal SKD CPNS: TWK, TIU, TKP' };
export default function RootLayout({ children }) {
  return <html lang="id"><body className={f.className}>{children}</body></html>;
}
