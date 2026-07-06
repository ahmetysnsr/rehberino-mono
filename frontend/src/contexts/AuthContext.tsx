import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

type Role = 'user' | 'guide';

interface DecodedToken {
    [key: string]: any; // JWT claim keys can vary
}

interface AuthContextType {
    role: Role;
    userRole: string | null; // Backend'den gelen ham rol: "Customer", "TourGuide", "TourCompany", "Organizer"
    userName: string | null;
    userId: string | null;
    email: string | null;
    loading: boolean;
    login: (token: string) => void;
    logout: () => void;
    toggleRole: () => void; 
    setUserName: (name: string) => void;
    isVerified: boolean;
    profilePictureUrl: string | null;
    setProfilePictureUrl: (url: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// JWT'den claim değerini çıkarmak için yardımcı fonksiyon
// ClaimTypes.NameIdentifier, ClaimTypes.Email vb. farklı key formatlarında gelebilir
function getClaim(decoded: DecodedToken, ...keys: string[]): string | undefined {
    for (const key of keys) {
        if (decoded[key]) return decoded[key];
    }
    return undefined;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<Role>('user');
    const [userRole, setUserRole] = useState<string | null>(null);
    const [userName, setUserName] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [email, setEmail] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true); // Yüklenme durumu eklendi
    const [isVerified, setIsVerified] = useState<boolean>(false);
    const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null);

    const parseToken = (token: string) => {
        const decoded = jwtDecode<DecodedToken>(token);

        // .NET ClaimTypes kullanıyor, JWT'de farklı key'lerle gelebilir
        const id = getClaim(decoded, 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier', 'sub');
        const name = getClaim(decoded, 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name', 'name', 'unique_name');
        const emailVal = getClaim(decoded, 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress', 'email');
        const roleVal = getClaim(decoded, 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role', 'role');
        const emailVerified = getClaim(decoded, 'is_email_verified', 'IsEmailVerified');
        const phoneVerified = getClaim(decoded, 'is_phone_verified', 'IsPhoneVerified');
        const profilePic = getClaim(decoded, 'profile_picture_url');
        const verifiedStatus = 
            emailVerified?.toString().toLowerCase() === 'true' || 
            phoneVerified?.toString().toLowerCase() === 'true';

        setUserId(id || null);
        setUserName(name || 'Kullanıcı');
        setEmail(emailVal || null);
        setUserRole(roleVal || null);
        setRole(roleVal === 'Organizer' || roleVal === 'TourGuide' || roleVal === 'TourCompany' ? 'guide' : 'user');
        setIsVerified(verifiedStatus);
        setProfilePictureUrl(profilePic || null);
        return decoded;
    };

    const login = (token: string) => {
        localStorage.setItem('token', token);
        parseToken(token);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUserName(null);
        setUserId(null);
        setEmail(null);
        setUserRole(null);
        setRole('user');
        setIsVerified(false);
        setProfilePictureUrl(null);
    };

    const toggleRole = () => {
        setRole((prev) => (prev === 'user' ? 'guide' : 'user'));
    };

    // Uygulama ilk açıldığında LocalStorage'daki Token'ı kontrol et
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode<DecodedToken>(token);
                // Token süresi dolmuş mu?
                if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                    logout();
                } else {
                    parseToken(token);
                }
            } catch (error) {
                console.error("Geçersiz Token", error);
                logout();
            }
        }
        setLoading(false); // İlk kontrol bittiğinde loading false olur
    }, []);

    return (
        <AuthContext.Provider value={{ role, userRole, userName, userId, email, isVerified, login, logout, toggleRole, setUserName, loading, profilePictureUrl, setProfilePictureUrl }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
