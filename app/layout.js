import './globals.css';
import { AppProvider } from '../components/AppContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ChatWidget from '../components/ChatWidget';

export const metadata = {
  title: 'Mystique Boutique - Handcrafted Luxury Sarees & Jewellery',
  description: 'Elevate your ethnic wardrobe with our premium handcrafted luxury sarees and heritage temple jewellery collection.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
      </head>
      <body className="font-body bg-bg-white text-text-primary min-h-screen flex flex-col">
        <AppProvider>
          <Header />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
          <ChatWidget />
        </AppProvider>
      </body>
    </html>
  );
}
