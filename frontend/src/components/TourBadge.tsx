import { Badge } from "@mantine/core";

interface TourBadgeProps {
    text: string;
    color?: string;
}

export function TourBadge({ text, color = "blue" }: TourBadgeProps) {
    return (
        <Badge color={color} radius="xs">
            {text}
        </Badge>
    );
}
