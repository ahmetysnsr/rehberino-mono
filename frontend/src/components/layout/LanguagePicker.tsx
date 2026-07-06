import { ActionIcon, Menu } from '@mantine/core';
import { IconLanguage } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';

export function LanguagePicker() {
    const { i18n } = useTranslation();

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <Menu trigger="hover" openDelay={100} closeDelay={400}>
            <Menu.Target>
                <ActionIcon variant="transparent" c="var(--mantine-color-text)">
                    <IconLanguage size={20} />
                </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
                <Menu.Item onClick={() => changeLanguage('tr')}>🇹🇷 Türkçe</Menu.Item>
                <Menu.Item onClick={() => changeLanguage('en')}>🇬🇧 English</Menu.Item>
            </Menu.Dropdown>
        </Menu>
    );
}
