import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';

export const metadata = {
    title: 'TechLearn - Master Technical Skills',
    description: 'Professional online learning platform for technical courses - Python, Java, Web Development, Data Structures, AI/ML',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="bg-gray-50">
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
}
