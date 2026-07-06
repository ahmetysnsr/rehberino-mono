import { Box, Container, rem } from '@mantine/core';
import { ReactNode } from 'react';

interface AuthLayoutProps {
    children: ReactNode;
    minHeight?: number;
}

export function AuthLayout({ children, minHeight = 550 }: AuthLayoutProps) {
    return (
        <Box 
            style={{ 
                position: 'relative', 
                minHeight: minHeight, 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundImage: 'url(https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=1200&q=80)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                marginLeft: 'calc(50% - 50vw)',
                marginRight: 'calc(50% - 50vw)',
                padding: rem(40)
            }}
        >
            {/* Koyu arka plan filtresi (Karakterlerin okunabilirliğini artırır) */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 100%)' }} />
            
            <Container size="xl" w="100%" px="md" style={{ position: 'relative', zIndex: 11 }}>
                {children}
            </Container>
        </Box>
    );
}
