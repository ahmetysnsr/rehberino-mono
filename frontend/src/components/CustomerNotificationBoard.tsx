import { Paper, Stack, Anchor } from '@mantine/core';

export function CustomerNotificationBoard(
    { text, link }: { text: string; link: string }
) {
    return (
        <Stack gap="md" mb="md">
            <Paper p="md" radius="md" bg="brand">
                <Anchor
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    c="white"
                    fw={700}
                    td="underline"
                >
                    {text}
                </Anchor>

            </Paper>
        </Stack>
    );
}