import { createTheme, type MantineColorsTuple } from '@mantine/core';

const brandColors: MantineColorsTuple = [
    '#f8f0fc',
    '#f0dff9',
    '#e0bff2',
    '#d09fea',
    '#c07fe2',
    '#b05fda',
    '#9c36b5', // brand primary
    '#8c30a3',
    '#7c2a91',
    '#6c247f',
];

const secondaryColors: MantineColorsTuple = [
    '#fff0f0',
    '#ffe0e0',
    '#ffc0c0',
    '#ffa0a0',
    '#ff8080',
    '#ff6b6b', // brand secondary
    '#e66060',
    '#cc5656',
    '#b34b4b',
    '#994040',
];

export const theme = createTheme({
    primaryColor: 'brand',
    defaultGradient: { from: '#FF6B6B', to: '#9C36B5', deg: 45 },
    colors: {
        brand: brandColors,
        secondary: secondaryColors,
    },
    fontFamily: 'Outfit, sans-serif',
    headings: { 
        fontFamily: 'Outfit, sans-serif',
        fontWeight: '700',
    },
    components: {
        Button: {
            defaultProps: {
                radius: 'md',
            },
        },
    },
});